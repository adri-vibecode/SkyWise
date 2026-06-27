import { useRef, useEffect, useState, useCallback, useMemo } from 'react'

/**
 * VariableProximity — each character responds to mouse proximity by shifting
 * font-weight, creating a magnetic organic feel.
 *
 * Fixes over the previous version:
 * - chars memoized so handleMouseLeave dependency [chars.length] is always fresh
 * - weights initialised via useEffect-driven reset when label changes length,
 *   not just once in the lazy useState initialiser
 * - refs.current array is always trimmed to label length to avoid stale refs
 */
export function VariableProximity({
  label,
  className,
  style,
  fromFontWeight = 400,
  toFontWeight   = 900,
  radius         = 120,
  containerRef,
}) {
  const chars = useMemo(() => label.split(''), [label])
  const refs  = useRef([])
  // Trim or extend the refs array to always match label length
  refs.current = refs.current.slice(0, chars.length)

  const [weights, setWeights] = useState(() => chars.map(() => fromFontWeight))

  // Re-initialise weights when label length or fromFontWeight changes
  useEffect(() => {
    setWeights(chars.map(() => fromFontWeight))
  }, [chars.length, fromFontWeight])

  const handleMouseMove = useCallback((e) => {
    const container = containerRef?.current
    const rect = container
      ? container.getBoundingClientRect()
      : { left: 0, top: 0 }
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top

    setWeights(refs.current.map((el) => {
      if (!el) return fromFontWeight
      const r  = el.getBoundingClientRect()
      const cx = r.left - rect.left + r.width  / 2
      const cy = r.top  - rect.top  + r.height / 2
      const d  = Math.hypot(mx - cx, my - cy)
      const t  = Math.max(0, 1 - d / radius)
      return Math.round(fromFontWeight + t * (toFontWeight - fromFontWeight))
    }))
  }, [containerRef, fromFontWeight, toFontWeight, radius])

  const handleMouseLeave = useCallback(() => {
    setWeights(chars.map(() => fromFontWeight))
  }, [chars, fromFontWeight])

  useEffect(() => {
    const el = containerRef?.current ?? window
    el.addEventListener('mousemove', handleMouseMove, { passive: true })
    el.addEventListener('mouseleave', handleMouseLeave)
    return () => {
      el.removeEventListener('mousemove', handleMouseMove)
      el.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [handleMouseMove, handleMouseLeave, containerRef])

  return (
    <span
      className={className}
      style={{ display: 'inline-block', ...style }}
      aria-label={label}
    >
      {chars.map((ch, i) => (
        <span
          key={i}
          ref={el => { refs.current[i] = el }}
          aria-hidden="true"
          style={{
            display: 'inline-block',
            fontWeight: weights[i] ?? fromFontWeight,
            transition: 'font-weight 0.1s ease',
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}
