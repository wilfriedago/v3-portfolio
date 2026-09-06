const babelConfig = require('./babel.config')

module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      // Every file that may contain `stylex.create` has to be scanned here,
      // otherwise its rules never reach the stylesheet.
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
