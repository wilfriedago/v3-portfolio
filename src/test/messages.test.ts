import { describe, expect, it } from 'vitest'

import de from '../../messages/de.json'
import en from '../../messages/en.json'
import fr from '../../messages/fr.json'

type Messages = Record<string, unknown>

/** Flattens to dotted keys so catalogues can be compared structurally. */
function keysOf(value: Messages, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, inner]) =>
    typeof inner === 'object' && inner !== null ? keysOf(inner as Messages, `${prefix}${key}.`) : [`${prefix}${key}`]
  )
}

describe('message catalogues', () => {
  const base = keysOf(en).toSorted()

  it.each([
    ['fr', fr],
    ['de', de]
  ])('%s has exactly the same keys as en', (_name, catalogue) => {
    expect(keysOf(catalogue as Messages).toSorted()).toStrictEqual(base)
  })

  it.each([
    ['en', en],
    ['fr', fr],
    ['de', de]
  ])('%s has no empty strings', (_name, catalogue) => {
    const empty = Object.entries(catalogue as Messages).filter(([, v]) => v === '')
    expect(empty).toStrictEqual([])
  })
})
