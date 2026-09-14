import path from 'node:path'

const dev = process.env.NODE_ENV !== 'production'
const rootDir = import.meta.dirname

/**
 * StyleX compiles at build time, which means a Babel pass. Next 16.0.3+ runs
 * this alongside Turbopack, so the rest of the pipeline is unaffected.
 * `postcss.config.js` reuses these plugins to collect the generated CSS.
 */
export default {
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev,
        // The PostCSS plugin emits the stylesheet; nothing is injected at runtime.
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: { '~/*': [path.join(rootDir, 'src', '*')] },
        unstable_moduleResolution: { type: 'commonJS', rootDir }
      }
    ]
  ],
  presets: ['next/babel']
}
