import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useWeather } from '@/store/weather'
import { wmoEmoji } from '@/api/weather'
import { VariableProximity } from '@/components/effects/VariableProximity'

export function HourlyBiome() {
  const { weather, T, Ts } = useWeather()
  const hours = weather.data?.hourly || []
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const containerRef = useRef(null)

  return (
    <section className="biome" id="biome-4" ref={ref} style={{ flexDirection: 'column' }}>
      {/* Dark overlay for text readability */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6,12,31,0.40) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }}/>
      <div ref={containerRef} style={{ textAlign: 'center', marginBottom: 48 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          <div style={{ marginBottom: 12 }}>
            <VariableProximity label="Timeline Corridor" containerRef={containerRef} className="label" fromFontWeight={500} toFontWeight={800} radius={200}/>
          </div>
          <VariableProximity label="Next 24 Hours" containerRef={containerRef} className="display-md" fromFontWeight={600} toFontWeight={900} radius={200}/>
        </motion.div>
      </div>

      <div style={{
        display: 'flex', gap: 16, overflowX: 'auto', padding: '0 24px 20px',
        maxWidth: '100vw', scrollSnapType: 'x proximity',
      }} className="interactive">
        {hours.slice(0, 12).map((h, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.05, duration: 0.5, ease: [0.16,1,0.3,1] }}
            className="glass"
            style={{
              flex: '0 0 124px', padding: '22px 14px', textAlign: 'center',
              scrollSnapAlign: 'start',
            }}
          >
            <div className="mono" style={{ fontSize: 13, color: 'var(--color-base-70)' }}>
              {h.time.split('T')[1]}
            </div>
            <div style={{ fontSize: 36, margin: '14px 0' }}>{wmoEmoji(h.weather_code, 1)}</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-base)' }}>
              {T(h.temp)}°
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-accent)', marginTop: 8, minHeight: 16 }}>
              {h.precip_prob > 10 ? `💧 ${h.precip_prob}%` : ''}
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-accent2)', marginTop: 5, fontWeight: 600 }}>
              💨 {Math.round(h.wind)} km/h
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
