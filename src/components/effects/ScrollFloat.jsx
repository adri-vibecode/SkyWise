import { useMemo } from 'react'
import { motion, useTransform, useSpring } from 'framer-motion'

/**
 * Each character lives in its own component so useTransform/useSpring
 * are called at the TOP LEVEL of a component — never inside .map().
 * Calling hooks inside a loop is a Rules-of-Hooks violation that causes
 * React error #130 in production builds.
 */
function FloatChar({ ch, smoothT, dist, range }) {
  const charStart = range[0] + Math.abs(dist) * 0.004
  const charEnd   = Math.max(charStart + 0.001, range[1] + Math.abs(dist) * 0.004)

  const opacity = useTransform(smoothT, [charStart, charEnd], [1, 0])
  const y       = useTransform(smoothT, [charStart, charEnd], [0, dist * -14 - 40])
  const rotate  = useTransform(smoothT, [charStart, charEnd], [0, dist * 6])
  const blur    = useTransform(smoothT, [charStart, charEnd], [0, 8])
  const filter  = useTransform(blur, (b) => `blur(${b}px)`)

  return (
    <motion.span
      aria-hidden="true"
      style={{ display: 'inline-block', opacity, y, rotate, filter }}
    >
      {ch === ' ' ? '\u00A0' : ch}
    </motion.span>
  )
}

/**
 * ScrollFloat — reversed from ReactBits ScrollFloat pattern.
 * Text starts fully visible, then dissolves per-character as user scrolls.
 * Accepts scrollTMv: a Framer Motion Value (0→1 across the whole page).
 */
export function ScrollFloat({ text, className, style, scrollTMv, range = [0, 0.12] }) {
  const chars = useMemo(() => text.split(''), [text])
  const mid   = (chars.length - 1) / 2
  // Guard: useSpring requires a real MotionValue — if scrollTMv hasn't been
  // initialized yet (first render), render plain text without the effect.
  const smoothT = useSpring(scrollTMv ?? 0, { stiffness: 120, damping: 24 })

  return (
    <span
      className={className}
      style={{ display: 'inline-block', ...style }}
      aria-label={text}
    >
      {chars.map((ch, i) => (
        <FloatChar
          key={i}
          ch={ch}
          smoothT={smoothT}
          dist={i - mid}
          range={range}
        />
      ))}
    </span>
  )
}
