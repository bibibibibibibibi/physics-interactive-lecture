// Shared media for the single-lesson preview and the semester's projector.
import { buildSync } from 'esbuild'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const assets = resolve(root, 'public/weblec/td-c04-s06')
const read = name => readFileSync(name, 'utf8')
const base64 = name => readFileSync(name).toString('base64')
const labs = resolve(root, 'public/labs')
const vendor = resolve(root, 'public/weblec/sp5/vendor')
const images = {
  './andrews-lab-light.rgbe': 'data:application/octet-stream;base64,' + base64(resolve(labs, 'andrews-lab-light.rgbe')),
  './andrews-lab-room.jpg': 'data:image/jpeg;base64,' + base64(resolve(labs, 'andrews-lab-room.jpg')),
}
function bundle(file, format = 'iife') {
  return buildSync({ entryPoints: [file], bundle: true, platform: 'browser', write: false,
    alias: { 'three/addons': resolve(vendor, 'addons'), three: resolve(vendor, 'three.module.js') },
    define: { 'globalThis.__LAB_IMAGES__': JSON.stringify(images) },
    // Only the course lab can be selected in this file. Skip unused lazy entries in the university catalog.
    external: ['./angular-momentum-conservation.js', './thermodynamic-zeroth-law.js', './carnot-heat-engine.js'],
    target: 'es2022', minify: true, format, legalComments: 'inline' }).outputFiles[0].text
}

// Store the figure program once. Each iframe supplies its own initial state.
const figure = read(resolve(assets, 'figure.html'))
  .replace(/<script type="importmap">.*?<\/script>/, '')
  .replace('<link rel="stylesheet" href="figure.css">', () => '<style>' + read(resolve(assets, 'figure.css')) + '</style>')
  .replace('<script type="module" src="figure.js"></script>', () => '<script type="module">' +
    bundle(resolve(assets, 'figure.js'), 'esm').replace(/<\/script/gi, '<\\/script') + '</script>')
if (/<script [^>]*src=|<link rel="stylesheet"/i.test(figure)) throw Error('External figure asset')

// The offline lab shares the full experiment page, including its panel and camera controls.
const experimentPage = read(resolve(labs, 'experiment-3d.html'))
const labBody = experimentPage.split('<body class="lab-3d experiment-body">')[1].split('</body>')[0]
const labCss = [...experimentPage.matchAll(/<link rel="stylesheet" href="\.\/([^"]+)"/g)]
  .map(match => read(resolve(labs, match[1]))).concat(read(resolve(labs, 'thermodynamic-first-law.css'))).join('\n')
const labScript = bundle(resolve(labs, 'experiment-3d.js'), 'esm')

export { bundle, figure, labBody, labCss, labScript }
