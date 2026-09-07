import { defineConfig } from '@eloqnt/cli'

export default defineConfig({
  lint: {
    rules: {
      'duplicate-id': 'error',
      'inconsistent-args': 'error',
      'inconsistent-exact-plurals': 'error',
      'invalid-locale': 'error',
      'missing-other-case': 'error',
      'missing-translation': 'error',
      'orphan-message': 'error',
      'structure-mismatch': 'error',
      'superfluous-key': 'error',
      'undefined-key': 'error',
      'unreachable-plural-case': 'error'
    }
  },
  messages: {
    format: 'json',
    locales: 'infer',
    path: './messages',
    sourceLocale: 'en'
  },
  srcPath: './src'
})
