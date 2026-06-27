import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useWeather } from '@/store/weather'
import { wmoEmoji } from '@/api/weather'
import { AnimatedList } from '@/components/effects/AnimatedList'
import { VariableProximity } from '@/components/effects/VariableProximity'

function dayLabel(date, i) {
  if (i === 0) return 'Today'
  if (i === 1) return 'Tomorrow'
  try { return new Date(date + 'T12:00:00').toLocaleDateString([], { weekday: 'long' }) }
  catch { return date }
}

function UVBadge({ uv }) {
  const col = uv >= 8 ? '#ff4444' : uv >= 6 ? '#ff8800' : uv >= 3 ? '#ffcc00' : '#44cc44'
  return (
    <span style={{
      fontSize: 10, fontWeight: 800, padding: '2px 6px', borderRadius: 4,
      background: col + '22', color: col, border: `1px solid ${col}55`,
      fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap',
    }}>UV {uv ?? '—'}</span>
  )
}

export function WeeklyBiome() {
  const { weather, T, Ts } = useWeather()
  const days = weather.data?.daily || []
  const ref  = useRef(null)
  const containerRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  const items = days.map((d, i) => (
    <motion.div
      key={i}
      className="glass forecast-card"
      whileHover={{ y: -3, boxShadow: '0 12px 40px rgba(0,0,0,.4)' }}
      transition={{ duration: 0.18 }}
    >
      {/* Day name */}
      <div style={{ fontSize: 14, fontWeight: 700, color: i === 0 ? 'var(--color-accent)' : 'var(--color-base)', whiteSpace: 'nowrap' }}>
        {dayLabel(d.date, i)}
      </div>

      {/* Weather emoji */}
      <div style={{ fontSize: 28, textAlign: 'center' }}>{wmoEmoji(d.weather_code, 1)}</div>

      {/* Stats grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {/* Rain probability bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--color-base-70)', width: 12 }}>💧</span>
          <div style={{ flex: 1, height: 5, background: 'rgba(255,255,255,.1)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              width: `${d.precip_prob ?? 0}%`, height: '100%',
              background: 'linear-gradient(90deg, var(--color-accent), color-mix(in srgb, var(--color-accent) 40%, transparent))',
              borderRadius: 3,
            }}/>
          </div>
          <span className="mono" style={{ fontSize: 11, color: 'var(--color-accent)', width: 30 }}>{d.precip_prob ?? 0}%</span>
        </div>
        {/* Wind + UV row */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--color-base-70)', fontFamily: 'var(--font-mono)' }}>
            💨 {Math.round(d.wind_max ?? 0)} km/h
          </span>
          <UVBadge uv={Math.round(d.uv_max ?? 0)}/>
        </div>
      </div>

      {/* Min temp */}
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 11, color: 'var(--color-base-70)', marginBottom: 2 }}>Low</div>
        <div className="mono" style={{ fontSize: 16, fontWeight: 600, color: '#5fc9ff' }}>{T(d.temp_min)}°</div>
      </div>

      {/* Max temp */}
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 11, color: 'var(--color-base-70)', marginBottom: 2 }}>High</div>
        <div className="mono" style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-accent)' }}>{T(d.temp_max)}°</div>
      </div>
    </motion.div>
  ))

  return (
    <section className="biome" id="biome-5" ref={ref} style={{ flexDirection: 'column', padding: '60px 0' }}>
      {/* Dark overlay */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(6,12,31,0.55) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }}/>

      <div style={{ textAlign: 'center', marginBottom: 40, position: 'relative', zIndex: 1 }} ref={containerRef}>
        <div className="label" style={{ color: 'var(--color-accent)', marginBottom: 12 }}>7-Day Journey</div>
        <VariableProximity
          label="Weekly Forecast"
          containerRef={containerRef}
          className="display-md"
          fromFontWeight={600}
          toFontWeight={900}
          radius={200}
        />
      </div>

      <AnimatedList
        items={items}
        inView={inView}
        style={{ maxWidth: 680, width: '100%', padding: '0 20px', position: 'relative', zIndex: 1 }}
        className="interactive"
      />
    </section>
  )
}
