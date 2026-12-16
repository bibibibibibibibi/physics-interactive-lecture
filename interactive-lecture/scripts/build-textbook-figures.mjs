import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../../', import.meta.url))
const source = path.join(root, 'docs', 'textbook-figures')
const assets = path.join(root, 'interactive-lecture', 'public', 'learn', 'assets', 'images')
const exerciseAssets = path.join(root, 'interactive-lecture', 'server', 'exercise-media')
const work = path.join(root, 'work', 'textbook-figures')

async function figureNames() {
  const chapterDirs = await fs.readdir(source, { withFileTypes: true })
  const names = []
  for (const chapter of chapterDirs) {
    if (!chapter.isDirectory() || !/^(?:ch\d{2}|exercises)$/.test(chapter.name)) continue
    const files = await fs.readdir(path.join(source, chapter.name), { withFileTypes: true })
    for (const file of files) {
      if (!file.isFile() || !/^[a-z0-9][a-z0-9-]*\.tex$/.test(file.name)) continue
      names.push(chapter.name + '/' + path.basename(file.name, '.tex'))
    }
  }
  return names.sort()
}

async function compile(figure, runDir) {
  const tex = path.join(source, figure + '.tex')
  const intermediate = path.dirname(path.join(runDir, figure))
  const name = path.basename(figure)
  const output = path.join(intermediate, name + '.svg')
  const env = {
    ...process.env,
    TEXINPUTS: [source, process.env.TEXINPUTS ?? '', ''].join(path.delimiter),
  }
  await fs.mkdir(intermediate, { recursive: true })
  try {
    // The normal XeLaTeX driver emits PDF specials, which dvisvgm does
    // not render from XDV. Select the SVG driver before TikZ is loaded.
    const entry = '\\def\\pgfsysdriver{pgfsys-dvisvgm.def}\\input{' + path.basename(tex) + '}'
    await run('xelatex', [
      '-no-pdf', '-no-shell-escape', '-halt-on-error', '-interaction=nonstopmode',
      '-file-line-error', '-jobname=' + name, '-output-directory=' + intermediate, entry,
    ], { cwd: path.dirname(tex), env })
    const { stderr } = await run('dvisvgm', [
      '--no-fonts', '--exact-bbox', '--precision=4', '--page=1', '--output=' + output,
      path.join(intermediate, name + '.xdv'),
    ], {cwd: intermediate})
    if (/specials? (?:were )?ignored|error:/i.test(stderr)) throw new Error(stderr.trim())
  } catch (error) {
    const message = error.code === 'ENOENT' ? '需要安装 XeLaTeX 和 dvisvgm。'
      : [error.stdout, error.stderr].filter(Boolean).join('\n').trim() || error.message
    throw new Error(figure + '\n' + message)
  }
  const svg = await fs.readFile(output, 'utf8')
  const drawing = svg.replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/g, '')
  if (!/<svg\b[^>]+viewBox=("|')[^"']+\1/.test(svg) || /<(?:image|text|font)\b/.test(svg)
      || !/<(?:path|line|rect|circle|ellipse|polyline|polygon)\b/.test(drawing)) {
    throw new Error(figure + ' 的导出文件需要包含视口和矢量路径。')
  }
  return svg
}

async function main() {
  const names = await figureNames()
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const selected = args.filter(arg => arg !== '--check')
  const figures = selected.length ? [...new Set(selected)] : names
  const unknown = figures.filter(figure => !names.includes(figure))
  if (unknown.length) throw new Error('找不到图源 ' + unknown.join('、'))
  if (!figures.length) throw new Error('没有找到课本图源。')

  await fs.mkdir(work, { recursive: true })
  const runDir = await fs.mkdtemp(path.join(work, 'build-'))

  // Compile every selected source successfully before touching public assets.
  const completed = []
  for (let i = 0; i < figures.length; i += 4) {
    const batch = figures.slice(i, i + 4)
    const results = await Promise.allSettled(batch.map(figure => compile(figure, runDir)))
    const failures = results.filter(result => result.status === 'rejected')
    if (failures.length) throw new Error(failures.map(result => result.reason.message).join('\n\n'))
    completed.push(...results.map(result => result.value))
  }

  const stale = []
  for (let i = 0; i < figures.length; i++) {
    const target = figures[i].startsWith('exercises/')
      ? path.join(exerciseAssets, path.basename(figures[i]) + '.svg')
      : path.join(assets, figures[i] + '.svg')
    const existing = await fs.readFile(target, 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error
      return null
    })
    if (existing === completed[i]) continue
    if (check) {
      stale.push(figures[i])
    } else {
      // The work and asset directories are in the same checkout.
      const staged = path.join(runDir, figures[i] + '.svg')
      await fs.rename(staged, target)
    }
  }
  if (stale.length) throw new Error('需要重新导出的 SVG\n' + stale.join('\n'))
  console.log((check ? '已核对 ' : '已导出 ') + figures.length + ' 幅矢量图。')
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
