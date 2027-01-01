#!/usr/bin/env python3
"""Check local release dependencies and Git coverage; never build or publish.

Run from any directory on Windows/macOS: python check-release.py [options].
This is a file/version check, not browser, teaching, listening or Windows QA.
"""

import argparse
import base64
from datetime import datetime, timezone
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import parse_qs, unquote, urlsplit


REPO = Path(__file__).resolve().parents[2]
APP = REPO / "interactive-lecture"
MENUS = {
    "courses_analytical.json": {"analytical-mechanics"},
    "courses.json": {"shm", "rotvec", "pendulum", "energy", "compose", "damping", "emosc", "nonlinear"},
    "courses_foundation.json": {"pre_vector"},
    "courses_special.json": {"sp%d" % n for n in range(1, 9)},
}
POSES = "wave point_up explain laser think emphasis nod shrug write laser_up laser_down laser_high laser_low laser_far laser_circle laser_lean".split()
ID = re.compile(r"^[a-z][a-z0-9_-]*$")
MODULE_BINDINGS = r"(?:\{[^{}]*\}|\*\s+as\s+[\w$]+)"
IMPORT = re.compile(
    # Exports only name a module when they re-export bindings with "from".
    rf"(?<![\w$.])(?:"
    rf"import\s*(?:\(\s*|(?:{MODULE_BINDINGS}|[\w$]+(?:\s*,\s*{MODULE_BINDINGS})?)\s*from\s*)?"
    rf"|export\s*(?:{MODULE_BINDINGS}|\*)\s*from\s*)['\"]([^'\"]+)['\"]"
)
CSS_URL = re.compile(r"url\(\s*['\"]?([^)'\"\s]+)|@import\s+['\"]([^'\"]+)", re.I)
DOCUMENT_URL = re.compile(r"(?:\bfetch\s*\(|\.(?:src|href)\s*=\s*)['\"]([^'\"]+)['\"]")
MODULE_URL = re.compile(r"\bnew\s+URL\s*\(\s*['\"]([^'\"]+)['\"]\s*,\s*import\.meta\.url\s*\)")
MEDIA_SET = re.compile(r"\bnew\s+Set\s*\(\s*\[([^\]]*)\]", re.S)
VITE_DEPS = re.compile(r"\bm\.f\s*\|\|\s*\(\s*m\.f\s*=\s*\[([^\]]*)\]", re.S)
QUOTED = re.compile(r"['\"]([^'\"]+)['\"]")
RUNTIME_EXT = {".html", ".js", ".mjs", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".webm", ".mp3", ".wav", ".json", ".woff", ".woff2", ".ttf", ".otf"}


class PageReferences(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.references, self.scripts, self.styles = [], [], []
        self.kind, self.attrs, self.body = None, {}, []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in {"script", "style"}:
            self.kind, self.attrs, self.body = tag, a, []
        for key in ({"script": ["src"], "link": ["href"], "img": ["src"], "image": ["href", "xlink:href"], "use": ["href", "xlink:href"], "iframe": ["src"], "video": ["src", "poster"], "audio": ["src"], "source": ["src"], "a": ["href"]}.get(tag, [])):
            if a.get(key):
                self.references.append(a[key])
        if a.get("style"):
            self.styles.append(a["style"])

    def handle_data(self, data):
        if self.kind:
            self.body.append(data)

    def handle_endtag(self, tag):
        if tag == self.kind:
            target = self.scripts if tag == "script" else self.styles
            target.append((self.attrs, "".join(self.body)) if tag == "script" else "".join(self.body))
            self.kind, self.body = None, []


class ReleaseCheck:
    def __init__(self, dist=None, exports=None):
        self.dist = (dist or APP / "dist").resolve()
        # None keeps standalone checker coverage; packaging selects exports.
        self.exports = exports
        self.errors, self.inputs, self.edges, self.external = [], {}, set(), set()
        self.transforms = {}
        self.service_routes = set()
        self.visited, self.course_titles = set(), {}
        self.counts = {"courses": 0, "menus": 0, "html": 0, "embedded_courses": 0}

    def label(self, path):
        return path.relative_to(REPO).as_posix()

    def fail(self, message):
        self.errors.append(message)

    def require(self, path, context):
        path = path.resolve()
        if not path.is_relative_to(REPO):
            self.fail("Dependency escapes repository: %s (%s)" % (path, context))
            return False
        if not path.is_file():
            self.fail("Missing file: %s (%s)" % (self.label(path), context))
            return False
        if path not in self.inputs:
            data = path.read_bytes()
            self.inputs[path] = {"path": self.label(path), "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
        return True

    def reference(self, value, owner, webroot, context, recurse=True, imports=None, document=None):
        if not isinstance(value, str) or not value.strip():
            self.fail("Empty runtime reference: %s (%s)" % (self.label(owner), context))
            return
        value = value.strip()
        try:
            parts = urlsplit(value)
        except ValueError:
            self.fail("Invalid runtime URL: %s (%s)" % (self.label(owner), context))
            return
        if parts.scheme or parts.netloc:
            if not value.startswith(("data:", "blob:", "javascript:", "mailto:", "tel:")):
                self.external.add(value)
            return
        if not parts.path or value.startswith("#"):
            return
        path = (webroot / unquote(parts.path).lstrip("/")) if parts.path.startswith("/") else (owner.parent / unquote(parts.path))
        if parts.path.endswith("/"):
            path /= "index.html"
        path = path.resolve()
        self.edges.add((self.label(owner), self.label(path) if path.is_relative_to(REPO) else str(path), context))
        if self.require(path, context) and recurse:
            self.walk(path, webroot, imports, document)
        # Native synchronized-video wrappers bind their video with ?file=.
        for item in parse_qs(parts.query).get("file", []):
            if Path(urlsplit(item).path).suffix.lower() in {".mp4", ".webm", ".mp3", ".wav"}:
                self.reference(item, path, webroot, "query file media", recurse=False)

    def course_assets(self, doc, owner, webroot, course, embedded_media=None):
        media = embedded_media or {}
        course_owner = webroot / "weblec" / course / "weblec.json"
        slides = doc.get("slides")
        if not isinstance(slides, list) or not slides:
            self.fail("No slides array: %s" % self.label(owner))
            return
        for slide in slides:
            if not isinstance(slide, dict) or not isinstance(slide.get("elements"), list):
                self.fail("Invalid elements: %s" % self.label(owner))
                continue
            for element in slide["elements"]:
                if not isinstance(element, dict):
                    self.fail("Invalid element: %s" % self.label(owner))
                    continue
                if element.get("type") in {"img", "image", "html", "video", "audio"}:
                    src = element.get("src")
                    if isinstance(src, str) and src in media and isinstance(media[src], str) and media[src].startswith("data:"):
                        continue
                    self.reference(src, course_owner, webroot, "course %s %s element" % (course, element.get("type")))
                if element.get("poster"):
                    self.reference(element["poster"], course_owner, webroot, "video poster", recurse=False)

    def javascript(self, text, owner, webroot, imports=None, document=None):
        # Specific runtime syntax only: arbitrary strings/metadata are not paths.
        imports, document = imports or {}, document or owner
        for value in IMPORT.findall(text):
            target, base = value, owner
            if not value.startswith(("./", "../", "/")) and not urlsplit(value).scheme:
                for prefix in sorted(imports, key=len, reverse=True):
                    if value == prefix or (prefix.endswith("/") and value.startswith(prefix)):
                        mapped, base = imports[prefix]
                        target = mapped + value[len(prefix):]
                        break
                else:
                    self.fail("Unresolved bare module import %s: %s" % (value, self.label(owner)))
                    continue
            self.reference(target, base, webroot, "JavaScript module import", imports=imports, document=document)
        for value in MODULE_URL.findall(text):
            self.reference(value, owner, webroot, "module-relative URL", imports=imports, document=document)
        for value in DOCUMENT_URL.findall(text):
            if Path(urlsplit(value).path).suffix.lower() in RUNTIME_EXT:
                self.reference(value, document, webroot, "document-relative runtime URL", imports=imports, document=document)
            elif value.startswith("/") and not value.startswith("//"):
                self.service_routes.add(value)
        for rx in (MEDIA_SET, VITE_DEPS):
            for group in rx.findall(text):
                for value in QUOTED.findall(group):
                    if Path(urlsplit(value).path).suffix.lower() in RUNTIME_EXT:
                        # With base: './', Vite resolves preload URLs against
                        # import.meta.url. Other builds use root-based assets/.
                        rooted = rx is VITE_DEPS and not value.startswith(("./", "../"))
                        base = webroot / "index.html" if rooted else owner
                        self.reference(value, base, webroot, "literal runtime allowlist", imports=imports, document=document)

    def css(self, text, owner, webroot):
        for match in CSS_URL.finditer(text):
            self.reference(match.group(1) or match.group(2), owner, webroot, "CSS dependency")

    def walk(self, path, webroot, imports=None, document=None):
        document = document or path
        key = (path, webroot, document)
        if key in self.visited:
            return
        self.visited.add(key)
        suffix = path.suffix.lower()
        if suffix not in {".html", ".js", ".mjs", ".css", ".svg"}:
            return
        try:
            text = path.read_text(encoding="utf-8-sig")
        except UnicodeError:
            self.fail("Non UTF-8 runtime text: %s" % self.label(path))
            return
        if suffix in {".js", ".mjs"}:
            self.javascript(text, path, webroot, imports, document)
        elif suffix == ".css":
            self.css(text, path, webroot)
        elif suffix in {".html", ".svg"}:
            self.counts["html"] += suffix == ".html"
            page = PageReferences()
            page.feed(text)
            mapping = dict(imports or {})
            for attrs, script in page.scripts:
                if attrs.get("type") == "importmap":
                    try:
                        value = json.loads(script)
                        for prefix, target in value.get("imports", {}).items():
                            if not isinstance(target, str):
                                raise ValueError("importmap target is not a string")
                            mapping[prefix] = (target, path)
                        # Scope-specific resolution is deliberately not guessed.
                        if value.get("scopes"):
                            self.fail("Scoped importmap requires explicit resolution support: %s" % self.label(path))
                    except (ValueError, AttributeError, TypeError):
                        self.fail("Invalid importmap: %s" % self.label(path))
            for value in page.references:
                if value.startswith(("data:text/javascript", "data:application/javascript")) and ";base64," in value:
                    try:
                        self.javascript(base64.b64decode(value.split(",", 1)[1]).decode("utf-8"), path, webroot, mapping, path)
                    except (ValueError, UnicodeError):
                        self.fail("Invalid embedded script: %s" % self.label(path))
                else:
                    self.reference(value, path, webroot, "HTML runtime reference", imports=mapping, document=path)
            for style in page.styles:
                self.css(style, path, webroot)
            for attrs, script in page.scripts:
                if attrs.get("type") == "importmap":
                    continue
                # HTTP single-file exports contain real course JSON and inline
                # image/font payloads. Read those objects, not provenance strings.
                data, media = None, {}
                for name in ("__WEBLEC__", "__WEBLEC_MEDIA__"):
                    match = re.search(r"window\." + name + r"\s*=\s*", script)
                    if match:
                        try:
                            value, length = json.JSONDecoder().raw_decode(script[match.end():])
                            data, media = (value, media) if name == "__WEBLEC__" else (data, value)
                            script = script[:match.start()] + script[match.end() + length:]
                        except ValueError:
                            self.fail("Invalid embedded %s: %s" % (name, self.label(path)))
                if data is not None:
                    match = re.search(r"searchParams\.set\(\s*['\"]course['\"]\s*,\s*['\"]([^'\"]+)['\"]", text[:2000])
                    course = match.group(1) if match else self.course_titles.get(data.get("title"))
                    if not course and "weblec" in path.parts:
                        course = path.parts[path.parts.index("weblec") + 1]
                    if not course or not ID.fullmatch(course):
                        self.fail("Cannot resolve embedded course runtime base: %s" % self.label(path))
                    else:
                        self.counts["embedded_courses"] += 1
                        self.course_assets(data, path, webroot, course, media)
                if attrs.get("type") not in {"application/json", "application/ld+json"}:
                    self.javascript(script, path, webroot, mapping, path)

    def series(self):
        """Include files selected at runtime by the two course menus in release ZIPs."""
        public = APP / "public"
        manifest = self.dist / "series-manifest.json"
        if self.require(manifest, "series build"):
            try:
                self.transforms = json.loads(manifest.read_bytes())
                if not isinstance(self.transforms, dict):
                    raise ValueError()
            except ValueError:
                self.fail("Invalid series-manifest.json")
                self.transforms = {}
        for n in range(2, 7):
            for suffix in (".json", ".flac"):
                self.require(APP / "series-media" / ("sp%d" % n + suffix), "published series input")
        self.require(self.dist / "weblec/sp5/vendor/katex-license.txt", "KaTeX license")
        for folder in ("thermodynamics", "labs"):
            for src in (public / folder).rglob("*"):
                if src.is_file() and src.suffix in RUNTIME_EXT | {".glb", ".rgbe"}:
                    self.require(src, "series input")
                    self.require(self.dist / src.relative_to(public), "series reading and labs")
        for leaf in ("thermodynamics/book-practice.js", "thermodynamics/book-print.js",
                     "thermodynamics/book-diagram.js", "labs/book-stations.js"):
            self.require(self.dist / leaf, "series companion")
        ids = ["td-c%02d-s%02d" % (c, n) for c, count in enumerate((6, 7, 7, 8, 6, 5), 1)
               for n in range(1, count + 1)] + sorted(MENUS["courses_special.json"])
        self.counts["series_lessons"] = len(ids)
        corrections = json.loads((APP / "scripts/inquiry-pronunciation.json").read_bytes())
        for course in ids:
            base = self.dist / "weblec" / course
            folder = base / "inquiry" if course in {"sp2", "sp3", "sp4", "sp5", "sp6"} else base
            src = public / "weblec" / course
            for name in ("weblec.json", "audio.mp3"):
                self.require(src / name, "series input")
            for asset in src.glob("*"):
                if asset.suffix in {".svg", ".js", ".css", ".mjs", ".png"}:
                    self.require(asset, "series input")
                    self.require(base / asset.name, "series media")
            for svg in (base / "inquiry").glob("*.svg"):
                if re.fullmatch(r"(?:book-)?p\d+-[\w.-]+\.svg", svg.name):
                    self.require(svg, "staged figure")
            script = folder / "weblec.json"
            if not self.require(script, "series lesson"):
                continue
            try:
                doc = json.loads(script.read_bytes())
                if not isinstance(doc, dict):
                    raise ValueError()
            except ValueError:
                self.fail("Invalid lesson: " + course)
                continue
            self.course_assets(doc, script, self.dist, course)
            if course in corrections:
                wav = folder / "pronunciation.wav"
                if self.require(wav, "corrected lecture"):
                    pcm = wav.read_bytes()[44:]
                    if not pcm or hashlib.sha256(pcm).hexdigest() != doc.get("inquiryTake"):
                        self.fail("Mismatched corrected audio: " + course)
            else:
                self.require(base / "audio.mp3", "original lecture")
            if course.startswith("sp"):
                link = base / "slides-preview.html"
                if self.require(link, "special slides redirect") and "location.replace" not in link.read_text(encoding="utf-8"):
                    self.fail("Old slides entry: " + course)

    def matching_pair(self, source, output):
        name = source.relative_to(APP / "public").as_posix()
        if name == "weblec/courses_special.json" or re.fullmatch(r"weblec/sp[1-8]/weblec\.json", name):
            return self.transforms.get(name) == {
                "source": self.inputs[source]["sha256"], "output": self.inputs[output]["sha256"]}
        return self.inputs[source]["sha256"] == self.inputs[output]["sha256"]

    def menus(self):
        # The homepage constructs these URLs dynamically. Include the chapter
        # lists and illustrations in the same checked deployment as the player.
        public = APP / "public"
        assets = [Path("aqiang-hero", name + ".png") for name in
                  ("emphasis", "explain", "flip", "question", "write")]
        assets.extend(Path("weblec", "courses_" + subject + ".json") for subject in (
            "mechanics", "newton", "momentum", "rotation", "electric", "conductor", "magnetic",
            "induction", "wave", "optics", "thermal", "thermo", "relativity", "quantum", "nuclear"))
        for rel in assets:
            pair = [root / rel for root in (public, self.dist)]
            if all(self.require(path, "homepage") for path in pair) and not self.matching_pair(*pair):
                self.fail("Different homepage asset: " + rel.as_posix())
        for name, expected in MENUS.items():
            copies = [root / "weblec" / name for root in (APP / "public", self.dist)]
            docs = []
            for path in copies:
                if not self.require(path, "menu"):
                    continue
                try:
                    rows = json.loads(path.read_text(encoding="utf-8-sig"))
                except (ValueError, UnicodeError):
                    self.fail("Invalid menu JSON: %s" % self.label(path))
                    continue
                ids = [row.get("id") for row in rows if isinstance(row, dict)] if isinstance(rows, list) else []
                if len(ids) != len(expected) or any(not isinstance(i, str) or not ID.fullmatch(i) for i in ids) or set(ids) != expected:
                    self.fail("Menu IDs/count differ from expected %d: %s" % (len(expected), self.label(path)))
                    continue
                if name == "courses_special.json" and any(row.get("lectureAvailable") is not True for row in rows):
                    self.fail("All eight special lectures must have lectureAvailable=true: %s" % self.label(path))
                docs.append(rows)
                self.counts["menus"] += 1
            if len(docs) != 2:
                continue
            if name == "courses_special.json":
                for row in docs[1]:
                    if row.get("slidesUrl") != "/slides.html?course=" + row["id"] + "&mode=step":
                        self.fail("Incorrect teacher entry: " + row["id"])
            if not self.matching_pair(*copies):
                self.fail("public/dist menu bytes differ: %s" % name)
            for row in docs[0]:
                course = row["id"]
                self.counts["courses"] += 1
                for leaf in ("weblec.json", "audio.mp3"):
                    pair = [p.parent / course / leaf for p in copies]
                    okay = [self.require(p, "course " + course) for p in pair]
                    if all(okay):
                        if not pair[0].stat().st_size or not self.matching_pair(*pair):
                            self.fail("Empty or different public/dist %s: %s" % (leaf, course))
                for path in [p.parent / course / "weblec.json" for p in copies]:
                    if not path.is_file():
                        continue
                    try:
                        doc = json.loads(path.read_text(encoding="utf-8-sig"))
                        if not isinstance(doc, dict):
                            raise ValueError("not an object")
                    except (ValueError, UnicodeError):
                        self.fail("Invalid course JSON: %s" % self.label(path))
                        continue
                    self.course_titles[doc.get("title")] = course
                    webroot = path.parents[2]
                    self.course_assets(doc, path, webroot, course)
                    self.require(path.parent / "logo.png", "default course logo")
                    characters = {doc.get("character", "aqiang")} | {c.get("id") for c in doc.get("characters", []) if isinstance(c, dict)}
                    for character in characters:
                        if not isinstance(character, str) or not ID.fullmatch(character):
                            self.fail("Invalid teacher character: %s" % self.label(path))
                            continue
                        for pose in POSES:
                            self.require(webroot / "poses" / character / ("pose_" + pose + ".png"), "teacher pose")
                        if character in {"aqiang", "professor", "zhongshan"}:
                            for sheet in ("gesture-sequence.webp", "cue-sequence.webp"):
                                self.require(webroot / "poses" / character / sheet, "teacher animation")
                for webroot in (APP / "public", self.dist):
                    if row.get("slidesUrl"):
                        self.reference(row["slidesUrl"], webroot / "index.html", webroot, "menu slidesUrl")

    def live_recordings(self):
        """The classroom selects these tracks dynamically, unlike the teacher decks."""
        roots = (APP / "public", self.dist)
        plan = roots[0] / "learn/study-plan.json"
        if not self.require(plan, "student lesson guide"):
            return
        try:
            lessons = json.loads(plan.read_text(encoding="utf-8-sig"))["lessons"]
            if not isinstance(lessons, dict):
                raise ValueError("invalid lesson map")
        except (KeyError, ValueError, TypeError):
            self.fail("Invalid lesson guide: %s" % self.label(plan))
            return
        files = [Path("learn/study-plan.json")]
        for course, lesson in lessons.items():
            if isinstance(lesson, dict) and lesson.get("edition") == "live":
                if not ID.fullmatch(course):
                    self.fail("Invalid narrated lesson ID: %s" % course)
                    continue
                files.extend(Path("weblec", course, "live", name) for name in ("weblec.json", "audio.mp3"))
        for rel in files:
            paths = [(root / rel).resolve() for root in roots]
            if all(self.require(p, "live classroom") for p in paths):
                source, installed = (self.inputs[p] for p in paths)
                if not source["bytes"] or source["sha256"] != installed["sha256"]:
                    self.fail("Empty or different public/dist classroom asset: %s" % rel)

    def player_entries(self):
        for leaf in ("index.html", "slides.html"):
            path = self.dist / leaf
            if self.require(path, "deployment entry"):
                self.walk(path, self.dist)

    def run(self):
        self.series()
        self.menus()
        self.live_recordings()
        webroot = self.dist
        self.player_entries()
        for leaf in ("启动交互课堂-win.bat", "启动交互课堂-mac.command", "serve-win.ps1", "serve-mac.py"):
            self.require(webroot / leaf, "deployment entry")
        # Maintained HTML routes include compatibility links.
        for folder, root in ((self.dist, webroot), (APP / "public" / "weblec", APP / "public")):
            for path in sorted(folder.rglob("*.html")):
                # Old review materials may remain locally for recovery. Only
                # their small maintained redirect is a Release entry point.
                if any(part.endswith("-review") for part in path.relative_to(folder).parts[:-1]) and path.name != "slides-preview.html":
                    continue
                if self.require(path, "retained HTML entry"):
                    self.walk(path, root)
        exports = sorted((APP / "slides-export").rglob("*.html")) if self.exports is None else self.exports
        for path in exports:
            if self.require(path, "selected standalone export"):
                self.walk(path, webroot)

    def git_check(self, check_index):
        try:
            raw = subprocess.check_output(["git", "ls-files", "--stage", "-z"], cwd=REPO)
        except (OSError, subprocess.CalledProcessError) as exc:
            self.fail("Git tracking cannot be verified: %s" % exc)
            return
        entries = {}
        for record in raw.split(b"\0"):
            if record:
                head, filename = record.split(b"\t", 1)
                _mode, oid, stage = head.decode("ascii").split()
                if stage != "0":
                    self.fail("Unmerged Git index: %s" % filename.decode("utf-8"))
                else:
                    entries[filename.decode("utf-8")] = oid
        # Deployment products and standalone exports are Release artifacts.
        # Verify their tracked source inputs, not generated dist/export copies.
        sources = {path for path in self.inputs if path.is_relative_to(APP / "public")}
        sources.update(path for path in self.inputs if path == REPO / "LICENSE" or path.is_relative_to(REPO / "docs"))
        sources.update(path for path in self.inputs if path.is_relative_to(APP / "series-media"))
        sources.update(APP / leaf for leaf in ("index.html", "slides.html", "package.json", "package-lock.json", "vite.config.ts"))
        sources.update((APP / "src").rglob("*"))
        sources.update(APP.glob("tsconfig*.json"))
        sources.update(APP / "scripts" / leaf for leaf in ("copy-launchers.mjs", "check-release.py", "package-release.py",
            "prepare-series.mjs", "prepare-inquiry-companions.mjs", "inquiry-pronunciation.json",
            "inquiry-figures.json", "inquiry-companions.json", "prepare_inquiry_audio.py",
            "prepare_inquiry_figures.py", "prepare_inquiry_print.py", "prepare_inquiry_pronunciation.py"))
        sources.update((REPO / "lecture_factory" / "assets" / "launcher").glob("*"))
        paths = sorted(self.label(path) for path in sources if path.is_file())
        for path in paths:
            if path not in entries:
                self.fail("Required release file is not in Git index: %s" % path)
        if check_index:
            # Git applies this repo's attributes/clean filters, including bat/ps1
            # LF normalization, without writing objects or changing the index.
            lines = "".join(json.dumps(path, ensure_ascii=False) + "\n" for path in paths)
            try:
                result = subprocess.run(["git", "hash-object", "--stdin-paths"], input=lines, text=True, encoding="utf-8", capture_output=True, cwd=REPO, check=True)
                oids = result.stdout.splitlines()
                if len(oids) != len(paths):
                    self.fail("Git hash-object returned an incomplete file list")
                for path, oid in zip(paths, oids):
                    if path in entries and oid != entries[path]:
                        self.fail("Required release file differs from staged bytes: %s" % path)
            except (OSError, subprocess.CalledProcessError) as exc:
                self.fail("Git staged-byte verification failed: %s" % exc)

    def seal_inputs(self):
        # A report must not mix inputs that changed while dependency traversal ran.
        for path, recorded in self.inputs.items():
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != recorded["sha256"]:
                self.fail("Release input changed during check: %s" % recorded["path"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--no-git-check", action="store_true", help="Development check before staging; does not prove clone completeness")
    mode.add_argument("--check-index", action="store_true", help="Also require current inputs to match staged Git blobs")
    mode.add_argument("--entry-assets", action="store_true", help="List verified player entry files and their transitive build assets as JSON for local updates")
    parser.add_argument("--report", type=Path, help="Write exact input SHA-256 and scope to a path inside work/")
    parser.add_argument("--dist-dir", type=Path, help="Check an isolated deployment directory inside this repository")
    args = parser.parse_args()
    report_path = args.report.resolve() if args.report and args.report.is_absolute() else ((REPO / args.report).resolve() if args.report else None)
    if report_path and not report_path.is_relative_to(REPO / "work"):
        parser.error("--report must be inside the repository work/ directory")
    dist = args.dist_dir.resolve() if args.dist_dir else APP / "dist"
    if not dist.is_relative_to(REPO):
        parser.error("--dist-dir must be inside the repository")
    check = ReleaseCheck(dist)
    if args.entry_assets:
        if args.report:
            parser.error("--entry-assets does not generate a full release report")
        check.player_entries()
        check.seal_inputs()
        if check.errors:
            parser.error("\n".join(sorted(set(check.errors))))
        files = {p.relative_to(dist).as_posix(): item["sha256"] for p, item in check.inputs.items()
                 if p.is_relative_to(dist / "assets") or p in (dist / "index.html", dist / "slides.html")}
        print(json.dumps(files, sort_keys=True))
        return 0
    check.run()
    if not args.no_git_check:
        check.git_check(args.check_index)
    check.seal_inputs()
    errors = sorted(set(check.errors))
    report = {
        "result": "failed" if errors else "passed",
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "scope": "release file completeness, public/deployment equality, static runtime dependencies and tracked source inputs; generated outputs need not be in Git",
        "not_verified": ["browser behavior", "Windows machine launch", "teaching accuracy", "full listening", "teacher approval", "remote link availability", "arbitrary computed JavaScript URLs"],
        "git_mode": "disabled_development_only" if args.no_git_check else ("tracked_and_staged_bytes" if args.check_index else "tracked_membership"),
        "checker_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        "counts": dict(check.counts, inputs=len(check.inputs), dependency_edges=len(check.edges)),
        "inputs": sorted(check.inputs.values(), key=lambda row: row["path"]),
        "dependency_edges": [{"from": a, "to": b, "reason": c} for a, b, c in sorted(check.edges)],
        "remote_runtime_references_not_fetched": sorted(check.external),
        "local_service_routes_not_checked": sorted(check.service_routes),
        "errors": errors,
    }
    if report_path:
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Release file check %s: %d courses, %d menu copies, %d inputs, %d errors; Git=%s." % (report["result"], check.counts["courses"], check.counts["menus"], len(check.inputs), len(errors), report["git_mode"]))
    for error in errors[:12]:
        print("  " + error)
    if len(errors) > 12:
        print("  Remaining errors are included in --report (%d total)." % len(errors))
    if report_path:
        print("Report: " + report_path.relative_to(REPO).as_posix())
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
