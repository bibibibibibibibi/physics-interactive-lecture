// Run the same TypeScript patches as the two web players, without starting a server.
import { build } from 'vite'
import { fileURLToPath } from 'node:url'

const [bundle] = await build({
  configFile: false,
  publicDir: false,
  logLevel: 'error',
  build: {
    write: false,
    minify: false,
    target: 'esnext',
    lib: {
      entry: fileURLToPath(new URL('../src/components/lecture/layouts/index.ts', import.meta.url)),
      formats: ['es'],
    },
  },
})
export const { layouts, projectLecture, projectPage } = await import(
  'data:text/javascript;charset=utf-8,' + encodeURIComponent(bundle.output[0].code)
)
