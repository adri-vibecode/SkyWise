import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/**
 * RotatingText — adapted from the ReactBits RotatingText pattern
 * (https://reactbits.dev/r/RotatingText-JS-CSS). The original cycles
 * single short words with a per-letter stagger; here it's adapted to
 * cycle full sentence-length statements (since this is used to state the
 * website's purpose, not a single keyword), using a simpler whole-phrase
 * vertical slide + blur transition so longer text doesn't read as
 * chaotic letter-soup. Loops continuously while mounted.
 */
export function RotatingText({ items, interval = 3200, className, style }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % items.length)
    }, interval)
    return () => clearInterval(id)
  }, [items.length, interval])

  return (
    <div className={className} style={{ position: 'relative', minHeight: '1.4em', overflow: 'hidden', ...style }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {items[index]}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
