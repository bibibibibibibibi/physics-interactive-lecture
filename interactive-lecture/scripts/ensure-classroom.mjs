// Respect an explicitly installed classroom and its own deployment lifecycle.
import { existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
if (!process.env.CLASSROOM_SITE_DIR && !['index.html','slides.html','series-manifest.json'].every(
  file=>existsSync(new URL('../dist/'+file,import.meta.url))
)) {
  execFileSync(process.execPath,[process.env.npm_execpath,'run','build'],{stdio:'inherit'})
}
