const path = require('node:path')

const dev = process.env.NODE_ENV !== 'production'

/**
 * StyleX compiles at build time, which means a Babel pass. Next 16.0.3+ runs
 * this alongside Turbopack, so the rest of the pipeline is unaffected.
 * `postcss.config.cjs` reuses these plugins to collect the generated CSS.
 */
module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@stylexjs/babel-plugin',
      {
        dev,
        // The PostCSS plugin emits the stylesheet; nothing is injected at runtime.
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: { '~/*': [path.join(__dirname, 'src', '*')] },
        unstable_moduleResolution: { type: 'commonJS', rootDir: __dirname }
      }
    ]
  ]
}
