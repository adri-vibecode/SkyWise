import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useWeather } from '@/store/weather'
import { SearchBar } from '@/components/ui/SearchBar'
import { ScrollFloat } from '@/components/effects/ScrollFloat'
import { RotatingText } from '@/components/effects/RotatingText'
import { VariableProximity } from '@/components/effects/VariableProximity'
import { wmoEmoji, wmoText } from '@/api/weather'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 32 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: [0.16,1,0.3,1], delay },
})

const PURPOSE_STATEMENTS = [
  'Explore the sky. Understand the world.',
  'Real weather, rendered as a living atmosphere.',
  'Feel the forecast before you read it.',
  'Every biome tells the story of today\'s sky.',
]

export function HeroBiome({ scrollTMv }) {
  const { weather, T, Ts } = useWeather()
  const d = weather.data
  const c = d?.current
  const containerRef = useRef(null)

  return (
    <section className="biome" id="biome-0" style={{ minHeight: '100vh' }}>
      {/* Dark overlay for text readability on bright sky */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 80% 60% at 50% 60%, rgba(6,12,31,0.38) 0%, transparent 100%)',
        pointerEvents: 'none', zIndex: 1,
      }}/>

      <div
        ref={containerRef}
        style={{
          textAlign: 'center', position: 'relative', zIndex: 10,
          padding: '100px 20px 0',
          width: '100%', maxWidth: 800, margin: '0 auto',
        }}
      >
        {/* SkyWise title — ScrollFloat dissolve only, no ShinyText per request */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16,1,0.3,1] }}
          style={{ marginBottom: 0 }}
        >
          <ScrollFloat text="SkyWise" scrollTMv={scrollTMv} className="site-title" />
        </motion.div>

        {/* Purpose tagline — pushed lower than heading with margin */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          style={{ marginTop: 20, marginBottom: 48 }}
        >
          <RotatingText items={PURPOSE_STATEMENTS} className="site-purpose" />
        </motion.div>

        {/* Live Atmosphere label */}
        <motion.div {...fadeUp(0.2)} style={{ marginBottom: 12 }}>
          <VariableProximity
            label="Live Atmosphere"
            containerRef={containerRef}
            className="label"
            fromFontWeight={500}
            toFontWeight={800}
            radius={160}
          />
        </motion.div>

        {/* Temperature big */}
        <motion.div
          {...fadeUp(0.35)}
          className="display-xl glow-white"
          style={{ color: 'var(--color-base)', marginBottom: 10 }}
        >
          {weather.isLoading ? (
            <span style={{ opacity: .3 }}>—</span>
          ) : (
            <>{T(c?.temp)}<span style={{ fontSize: '.32em', color: 'var(--color-base-70)', fontWeight: 400 }}>{Ts}</span></>
          )}
        </motion.div>

        {/* Condition */}
        <motion.div
          {...fadeUp(0.5)}
          style={{ fontSize: 'clamp(22px,3.2vw,36px)', marginBottom: 8, color: 'var(--color-accent2)', fontFamily: 'var(--font-display)', fontWeight: 600 }}
        >
          {c ? (
            <span>{wmoEmoji(c.weather_code, c.is_day)} {c.condition || wmoText(c.weather_code)}</span>
          ) : (
            <span style={{ opacity: .3 }}>Loading atmosphere…</span>
          )}
        </motion.div>

        {c && (
          <motion.div {...fadeUp(0.6)} style={{ color: 'var(--color-base-70)', fontSize: 17, marginBottom: 36 }}>
            Feels like {T(c.feels)}{Ts} · {c.humidity}% humidity
          </motion.div>
        )}

        {/* Search */}
        <motion.div {...fadeUp(0.65)} style={{ display: 'flex', justifyContent: 'center', marginBottom: 36 }} className="interactive">
          <SearchBar />
        </motion.div>

        {/* Stats row */}
        {c && (
          <motion.div {...fadeUp(0.82)} style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { label: 'Wind',     val: `${Math.round(c.wind_speed)} km/h`, icon: '💨', accent: true },
              { label: 'UV',       val: c.uv?.toFixed(0) || '—',            icon: '☀️', accent: false },
              { label: 'Pressure', val: `${Math.round(c.pressure)} hPa`,    icon: '🌡️', accent: true },
              { label: 'Cloud',    val: `${c.cloud}%`,                       icon: '☁️', accent: false },
            ].map(({ label, val, icon, accent }) => (
              <div key={label} className="hud-metric interactive" style={{ minWidth: 100, textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 5 }}>{icon}</div>
                <div className="hud-value mono" style={{ fontSize: 22, color: accent ? 'var(--color-accent2)' : 'var(--color-base)' }}>{val}</div>
                <div className="hud-label">{label}</div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2, duration: 1 }}
          style={{ position: 'absolute', bottom: -70, left: '50%', transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap' }}
        >
          <motion.div
            animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ fontSize: 24, color: 'var(--color-accent)' }}
          >↓</motion.div>
          <div className="label" style={{ marginTop: 5 }}>Scroll to journey</div>
        </motion.div>
      </div>
    </section>
  )
}
