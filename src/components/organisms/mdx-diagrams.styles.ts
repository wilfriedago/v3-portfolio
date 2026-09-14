import * as stylex from '@stylexjs/stylex'

import { media } from '~/styles/media.stylex'
import { color, font, fontSize, fontWeight, letterSpacing, lineHeight, radius, space } from '~/styles/tokens.stylex'

const styles = stylex.create({
  arrow: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  caption: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.normal,
    marginTop: space.x5,
    textAlign: 'center'
  },
  comparison: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: '1fr 1fr', [media.sm]: '1fr' }
  },
  comparisonColumn: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    padding: space.x5
  },
  comparisonEyebrow: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x2,
    textTransform: 'uppercase'
  },
  comparisonItems: {
    color: color.fgMuted,
    display: 'flex',
    flexDirection: 'column',
    fontSize: fontSize.sm,
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  comparisonStrong: {
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder
  },
  comparisonTitle: {
    color: color.fg,
    fontFamily: font.display,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    marginBottom: space.x3
  },
  decisionMeta: {
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3
  },
  decisionTitle: {
    color: color.fg,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginBottom: space.x2
  },
  event: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.fgMuted,
    fontSize: fontSize.sm,
    padding: space.x3
  },
  eventSpacer: {
    minHeight: '20px'
  },
  figure: {
    backgroundColor: color.bgSubtle,
    borderColor: color.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: '1px',
    margin: 0,
    marginBlock: space.x10,
    overflowX: 'auto',
    padding: { default: space.x6, [media.sm]: space.x4 }
  },
  flow: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: space.x3,
    justifyContent: 'center'
  },
  flowVertical: {
    alignItems: 'stretch',
    flexDirection: 'column'
  },
  hub: {
    alignItems: 'center',
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: { default: '1fr auto 1fr', [media.md]: '1fr' }
  },
  hubBody: {
    color: color.fgMuted,
    fontSize: fontSize.sm,
    marginTop: space.x1
  },
  hubCenter: {
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    padding: space.x5,
    textAlign: 'center'
  },
  hubColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3
  },
  hubItem: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    padding: space.x4
  },
  hubTitle: {
    color: color.fg,
    fontFamily: font.mono,
    fontSize: fontSize.xs
  },
  lane: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3
  },
  laneTitle: {
    borderBottomColor: color.border,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    color: color.fgSubtle,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wide,
    paddingBottom: space.x2,
    textTransform: 'uppercase'
  },
  layer: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: '1px',
    padding: space.x4
  },
  layerItems: {
    color: color.fgMuted,
    display: 'flex',
    flexWrap: 'wrap',
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    gap: space.x2,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  layerTitle: {
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    letterSpacing: letterSpacing.wider,
    marginBottom: space.x3,
    textTransform: 'uppercase'
  },
  layers: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3
  },
  loopDecision: {
    borderColor: color.borderStrong,
    borderRadius: radius.md,
    borderStyle: 'dashed',
    borderWidth: '1px',
    padding: space.x4
  },
  loopGrid: {
    alignItems: 'start',
    display: 'grid',
    gap: space.x6,
    gridTemplateColumns: { default: '2fr 1fr', [media.sm]: '1fr' }
  },
  loopStep: {
    alignItems: 'center',
    display: 'flex',
    gap: space.x3
  },
  loopSteps: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x3
  },
  node: {
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder,
    borderRadius: radius.sm,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.accent,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    paddingBlock: space.x2,
    paddingInline: space.x3,
    textAlign: 'center'
  },
  sequence: {
    display: 'grid',
    gap: space.x5,
    gridTemplateColumns: '1fr 1fr'
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: color.surfaceOverlay,
    borderRadius: radius.full,
    color: color.fgMuted,
    display: 'inline-flex',
    flexShrink: 0,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    height: '22px',
    justifyContent: 'center',
    width: '22px'
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: space.x5,
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  timelineBody: {
    color: color.fgMuted,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.normal
  },
  timelineMarker: {
    alignItems: 'center',
    backgroundColor: color.accentSurface,
    borderColor: color.accentBorder,
    borderRadius: radius.full,
    borderStyle: 'solid',
    borderWidth: '1px',
    color: color.accent,
    display: 'inline-flex',
    flexShrink: 0,
    fontFamily: font.mono,
    fontSize: fontSize.xs3,
    height: '26px',
    justifyContent: 'center',
    width: '26px'
  },
  timelineStep: {
    alignItems: 'flex-start',
    display: 'flex',
    gap: space.x4
  },
  timelineTitle: {
    color: color.fg,
    fontFamily: font.mono,
    fontSize: fontSize.xs,
    marginBottom: space.x1
  }
})

export default styles
