import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useWeather } from '@/store/weather'
import { VariableProximity } from '@/components/effects/VariableProximity'

export function RainBiome() {
  const { weather } = useWeather()
  const today  = weather.data?.daily?.[0]
  const c      = weather.data?.current
  const ref    = useRef(null)
  const containerRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const prob    = today?.precip_prob ?? 0
  const isWet   = prob > 40
  const hours   = weather.data?.hourly?.slice(0, 10) || []
  const maxProb = Math.max(...hours.map(h => h.precip_prob || 0), 1)

  return (
    <section className="biome" id="biome-3" ref={ref}>
      {/* Dark overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6,12,31,0.48) 0%, transparent 100%)',
        pointerEvents: 'none', zIndex: 0,
      }}/>

      <div
        ref={containerRef}
        style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '0 20px', maxWidth: 700, width: '100%' }}
      >
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          style={{ marginBottom: 18 }}
        >
          <VariableProximity
            label="Precipitation System"
            containerRef={containerRef}
            className="label"
            fromFontWeight={500}
            toFontWeight={800}
            radius={200}
          />
        </motion.div>

        {/* Probability big number */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }} animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16,1,0.3,1] }}
          className="display-lg glow-blue"
          style={{ color: 'var(--color-accent)', marginBottom: 10 }}
        >
          {prob}%
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="body-text"
          style={{ color: 'var(--color-base-70)', marginBottom: 44 }}
        >
          {isWet
            ? `A rain front is forming overhead. ${today?.precip?.toFixed(1) ?? 0}mm expected today.`
            : `Skies remain mostly dry. Only ${today?.precip?.toFixed(1) ?? 0}mm of precipitation expected.`}
        </motion.p>

        {/* Precipitation bar chart */}
        <motion.div
          className="glass"
          initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.4, duration: 0.65 }}
          style={{ padding: '28px 24px 20px', borderRadius: 20, marginBottom: 36 }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', height: 200, position: 'relative' }}>
            {/* Horizontal gridlines */}
            {[100, 75, 50, 25].map(v => (
              <div key={v} style={{
                position: 'absolute', left: 0, right: 0, bottom: `${v}%`,
                borderTop: '1px dashed rgba(255,255,255,0.08)',
              }}>
                <span style={{ fontSize: 10, color: 'var(--color-base-70)', position: 'absolute', left: 4, top: -8 }}>
                  {v}%
                </span>
              </div>
            ))}

            {/* Bars */}
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: '100%', width: '100%', paddingLeft: 32 }}>
              {hours.map((h, i) => {
                const pct = Math.max(3, (h.precip_prob / maxProb) * 100)
                const hr  = h.time.split('T')[1]
                return (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-accent)', fontFamily: 'var(--font-mono)' }}>
                      {h.precip_prob}%
                    </div>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={inView ? { height: `${pct}%` } : {}}
                      transition={{ delay: 0.5 + i * 0.06, duration: 0.6, ease: [0.16,1,0.3,1] }}
                      style={{
                        width: '100%', minHeight: 6,
                        borderRadius: '6px 6px 3px 3px',
                        background: 'linear-gradient(180deg, var(--color-accent), color-mix(in srgb, var(--color-accent) 30%, transparent))',
                        boxShadow: h.precip_prob > 50 ? '0 0 12px color-mix(in srgb, var(--color-accent) 50%, transparent)' : 'none',
                      }}
                    />
                    <div style={{ fontSize: 10, color: 'var(--color-base-70)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                      {hr}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.8 }}
          style={{ display: 'flex', gap: 12, justifyContent: 'center' }}
        >
          <div className="glass interactive" style={{ padding: '14px 22px' }}>
            <div className="label" style={{ fontSize: 12, marginBottom: 4 }}>Humidity</div>
            <div className="mono" style={{ color: 'var(--color-accent2)', fontWeight: 700, fontSize: 20 }}>
              {c?.humidity ?? '—'}%
            </div>
          </div>
          <div className="glass interactive" style={{ padding: '14px 22px' }}>
            <div className="label" style={{ fontSize: 12, marginBottom: 4 }}>Cloud Cover</div>
            <div className="mono" style={{ color: 'var(--color-accent2)', fontWeight: 700, fontSize: 20 }}>
              {c?.cloud ?? '—'}%
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
