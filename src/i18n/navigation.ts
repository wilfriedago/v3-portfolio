import { createNavigation } from 'next-intl/navigation'

import { routing } from './routing'

/**
 * Locale-aware replacements for `next/link` and the navigation hooks: they add
 * the current locale prefix automatically, so components link with plain paths
 * like `/writing` and never assemble locale segments by hand.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
