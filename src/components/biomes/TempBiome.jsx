import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import { useWeather } from '@/store/weather'
import { VariableProximity } from '@/components/effects/VariableProximity'

// Hot/cold is a data-driven thermal state, not a fixed brand color — so this
// scale is intentionally independent of whichever of the three luxury
// palettes happens to be active on this biome. Cold must always read blue.
function thermalColor(temp) {
  if (temp > 35) return '#ff6a36'   // Lava Orange-family — extreme heat
  if (temp > 25) return '#ff9a3d'   // Burnt Ember-family — warm
  if (temp > 10) return '#5fc9ff'   // cool blue
  return '#aee0ff'                  // pale ice blue — cold/frozen
}

export function TempBiome() {
  const { weather, T, Ts } = useWeather()
  const c = weather.data?.current
  const ref = useRef(null)
  const containerRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const temp = c?.temp ?? 20
  const col = thermalColor(temp)
  const highCol = thermalColor(weather.data?.daily?.[0]?.temp_max ?? temp)
  const lowCol  = thermalColor(weather.data?.daily?.[0]?.temp_min ?? temp)
  const climateLabel = temp > 35 ? 'Desert Heat' : temp > 25 ? 'Warm Climate' : temp > 15 ? 'Temperate' : temp > 5 ? 'Cool' : 'Frozen Zone'

  return (
    <section className="biome" id="biome-2" ref={ref}>
      {/* Dark overlay for text readability */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6,12,31,0.35) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }}/>
      <div ref={containerRef} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, flexWrap: 'wrap', padding: '0 20px' }}>

        {/* Energy marker */}
        <motion.div
          initial={{ opacity: 0, x: -40 }} animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16,1,0.3,1] }}
          style={{ position: 'relative', width: 260, height: 260 }}
        >
          <div style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: `radial-gradient(circle, ${col}30, transparent 70%)`,
            filter: 'blur(20px)',
          }}/>
          <div style={{
            position: 'absolute', inset: 34, borderRadius: '50%',
            background: `linear-gradient(135deg, ${col}, ${col}88)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 70px ${col}66, inset -10px -10px 30px rgba(0,0,0,.2)`,
            animation: 'crystal-pulse 4s ease-in-out infinite',
          }}>
            <div className="display-md mono" style={{ color: '#06080f', fontSize: 'clamp(36px,5vw,64px)' }}>
              {T(temp)}°
            </div>
          </div>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 40 }} animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16,1,0.3,1] }}
          style={{ maxWidth: 420 }}
        >
          <VariableProximity label="Temperature Field" containerRef={containerRef} className="label" fromFontWeight={500} toFontWeight={800} radius={200} style={{ color: col, marginBottom: 14 }}/>
          <h2 className="display-md" style={{ marginBottom: 18 }}>{climateLabel}</h2>
          <p className="body-text" style={{ color: 'var(--color-base-70)', marginBottom: 28 }}>
            Feels like <strong style={{ color: 'var(--color-base)' }}>{T(c?.feels)}{Ts}</strong> right now.
            {temp > 30 ? ' High heat — stay hydrated and seek shade.' :
             temp < 10 ? ' Cold conditions — dress warmly.' :
             ' Pleasant conditions for outdoor activity.'}
          </p>

          <div style={{ display: 'flex', gap: 12 }}>
            <div className="glass interactive" style={{ padding: '14px 18px' }}>
              <div className="label" style={{ color: 'var(--color-base-70)', fontSize: 12 }}>High Today</div>
              <div className="mono" style={{ fontSize: 26, fontWeight: 700, color: highCol, marginTop: 6 }}>
                {T(weather.data?.daily?.[0]?.temp_max)}{Ts}
              </div>
            </div>
            <div className="glass interactive" style={{ padding: '14px 18px' }}>
              <div className="label" style={{ color: 'var(--color-base-70)', fontSize: 12 }}>Low Today</div>
              <div className="mono" style={{ fontSize: 26, fontWeight: 700, color: lowCol, marginTop: 6 }}>
                {T(weather.data?.daily?.[0]?.temp_min)}{Ts}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
