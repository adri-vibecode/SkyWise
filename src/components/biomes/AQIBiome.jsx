import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { VariableProximity } from '@/components/effects/VariableProximity'
import { useWeather } from '@/store/weather'

function aqiColor(v) {
  if (!v) return '#8898bb'
  if (v <= 50)  return '#4ade80'
  if (v <= 100) return '#facc15'
  if (v <= 150) return '#fb923c'
  if (v <= 200) return '#f87171'
  if (v <= 300) return '#c084fc'
  return '#dc2626'
}
function aqiLabel(v) {
  if (!v) return 'Unknown'
  if (v <= 50)  return 'Good'
  if (v <= 100) return 'Moderate'
  if (v <= 150) return 'Unhealthy (Sensitive)'
  if (v <= 200) return 'Unhealthy'
  if (v <= 300) return 'Very Unhealthy'
  return 'Hazardous'
}
function aqiDesc(v) {
  if (!v) return 'Air quality data unavailable for this location.'
  if (v <= 50)  return 'The air is clean. Perfect for outdoor activity.'
  if (v <= 100) return 'Air quality is acceptable for most people.'
  if (v <= 150) return 'Sensitive groups may experience minor effects.'
  if (v <= 200) return 'Everyone may begin to feel health effects.'
  if (v <= 300) return 'Health alert — limit outdoor exertion.'
  return 'Emergency conditions — avoid outdoor exposure.'
}

export function AQIBiome() {
  const { weather } = useWeather()
  const aqi = weather.data?.aqi
  const ref = useRef(null)
  const containerRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const col = aqiColor(aqi?.index)

  return (
    <section className="biome" id="biome-1" ref={ref}>
      {/* Dark overlay for text readability */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6,12,31,0.45) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }}/>
      <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 20px', maxWidth: 600 }}>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          style={{ marginBottom: 22 }}
        >
          <VariableProximity
            label="Atmospheric Chamber"
            containerRef={containerRef}
            className="label"
            fromFontWeight={500}
            toFontWeight={800}
            radius={200}
            style={{ fontSize: 18 }}
          />
        </motion.div>

        {/* AQI Crystal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }} animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1, ease: [0.34,1.56,0.64,1], delay: 0.2 }}
          style={{ position: 'relative', width: 260, height: 260, marginBottom: 32 }}
        >
          {/* Outer rings */}
          {[1, 2, 3].map(i => (
            <div key={i} className="orb-ring" style={{
              width: `${100 + i * 22}%`, height: `${100 + i * 22}%`,
              top: `${-i * 11}%`, left: `${-i * 11}%`,
              color: col, opacity: 0.15 / i,
              animationDuration: `${10 + i * 4}s`,
            }}/>
          ))}

          {/* Crystal core */}
          <div
            className="aqi-crystal"
            style={{
              width: '100%', height: '100%',
              background: `radial-gradient(circle at 35% 30%, ${col}55, ${col}15 60%, transparent 100%)`,
              border: `1px solid ${col}55`,
              boxShadow: `0 0 80px ${col}40, inset 0 0 60px ${col}20`,
            }}
          >
            <div className="display-lg mono" style={{ color: col, textShadow: `0 0 40px ${col}`, fontSize: 'clamp(40px,6vw,76px)' }}>
              {aqi?.index || '—'}
            </div>
            <div className="label" style={{ color: col, marginTop: 10, fontSize: 14 }}>{aqiLabel(aqi?.index)}</div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="body-text" style={{ color: 'var(--color-base-70)', marginBottom: 36 }}
        >
          {aqiDesc(aqi?.index)}
        </motion.p>

        {/* Pollutant breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.65, duration: 0.6 }}
          style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {[
            { n: 'PM2.5', v: aqi?.pm25, u: 'μg/m³' },
            { n: 'PM10',  v: aqi?.pm10, u: 'μg/m³' },
            { n: 'O₃',    v: aqi?.o3,   u: 'ppb' },
            { n: 'NO₂',   v: aqi?.no2,  u: 'ppb' },
          ].map(({ n, v, u }) => (
            <div key={n} className="glass interactive" style={{ padding: '14px 20px', minWidth: 104 }}>
              <div className="label" style={{ fontSize: 12, marginBottom: 6 }}>{n}</div>
              <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: 'var(--color-accent2)' }}>
                {v ? v.toFixed(1) : '—'} <span style={{ fontSize: 11, color: 'var(--color-base-70)', fontWeight: 400 }}>{u}</span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
