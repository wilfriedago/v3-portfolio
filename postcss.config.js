import babelConfig from './babel.config.js'

export default {
  plugins: {
    '@stylexjs/postcss-plugin': {
      // Every file that may contain `stylex.create` has to be scanned here,
      // Otherwise its rules never reach the stylesheet.
      include: ['src/**/*.{js,jsx,ts,tsx}'],
      babelConfig: {
        babelrc: false,
        parserOpts: { plugins: ['typescript', 'jsx'] },
        plugins: babelConfig.plugins
      },
      useCSSLayers: true
    },
    autoprefixer: {}
  }
}
