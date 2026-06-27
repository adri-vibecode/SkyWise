import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

/**
 * AnimatedList — adapted from ReactBits AnimatedList pattern.
 * Items enter one-by-one from top, stacking downward with a spring.
 * Used for the 7-day forecast rows. Pass items as an array of React nodes
 * and they will animate in sequentially.
 */
export function AnimatedList({ items, inView, className, style, delay = 0 }) {
  const [visible, setVisible] = useState([])

  useEffect(() => {
    if (!inView) { setVisible([]); return }
    let i = 0
    const id = setInterval(() => {
      setVisible((v) => {
        if (i >= items.length) { clearInterval(id); return v }
        return [...v, i++]
      })
    }, 90)
    return () => clearInterval(id)
  }, [inView, items.length])

  return (
    <div className={className} style={style}>
      <AnimatePresence initial={false}>
        {visible.map((idx) => (
          <motion.div
            key={idx}
            layout
            initial={{ opacity: 0, y: -28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28, delay: delay + idx * 0.04 }}
          >
            {items[idx]}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
