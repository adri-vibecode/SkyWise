import { useEffect, useRef } from 'react'

/**
 * ShinyText — adapted from ReactBits ShinyText pattern.
 * Adds a travelling light-glint effect over text using a CSS animation
 * on a pseudo-element-style overlay (done with a <span> mask since React
 * can't use ::before). The effect only — no forced colour change.
 */
export function ShinyText({ children, className, style, speed = 3 }) {
  return (
    <span className={`shiny-text-wrapper ${className || ''}`} style={{ position: 'relative', display: 'inline-block', ...style }}>
      {children}
      <span
        className="shiny-text-glint"
        style={{ animationDuration: `${speed}s` }}
        aria-hidden="true"
      />
    </span>
  )
}
