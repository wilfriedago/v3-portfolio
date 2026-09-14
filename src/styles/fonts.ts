import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from 'next/font/google'

const sans = IBM_Plex_Sans({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-ibm-plex-sans'
})

const serif = IBM_Plex_Serif({
  display: 'swap',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-ibm-plex-serif',
  weight: ['400', '500', '600']
})

const mono = IBM_Plex_Mono({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-ibm-plex-mono',
  weight: ['400', '500']
})

export const fontVariables = `${sans.variable} ${serif.variable} ${mono.variable}`
