// Compile the same typed definitions for the local preview and its checks.
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const {outputFiles} = await build({
  absWorkingDir:root,
  stdin:{
    contents:[
      'export * from "./catalogue"',
      'export * from "./sketch"',
      'export * from "./sketches"',
      ...['rotation','induction','response','waves','aperture','grating','phase','compton'].map(name=>
        'export * as '+name+'Model from "./sketches-'+name+'"'),
      ...[1,2,3].map(i=>'export { chapter'+i+' } from "./sketches-'+i+'"'),
      'export * as gasModel from "./sketches-2-kit"',
      'export * as pathsModel from "./sketches-3d"',
      'export { circularField, airyZero } from "./pilots"',
      'export * from "./practice"',
      'export * from "./model"',
      'export * from "./pages"',
      'export * from "./context"',
      'export * from "./special-prompts"',
      'export * from "./special-feedback"',
      'export * from "./reflections-1-4"',
      'export * from "./reflections-5-8"',
      'export * from "./thermal-guides"',
      'export * from "./book-stations"',
      'export * from "./thermal-questions"',
      'export * from "./qualifications"',
      'export { plotTask } from "./plot-tasks"',
      'export * from "./projection-plan"',
      'export * from "./before-check"',
      'export * from "./assignment-pages"',
      'export * from "./reading-hints"',
      'export * from "@/lib/inquiry-study"',
      'export * from "./opening"',
    ].join('\n'),
    resolveDir:resolve(root,'src/components/lecture/inquiry'),
    loader:'tsx',
  },
  alias:{'@':resolve(root,'src')},
  jsx:'automatic', bundle:true, write:false, platform:'node', format:'esm',
  define:{'process.env.NODE_ENV':'"production"'},
})
export const api = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'))
