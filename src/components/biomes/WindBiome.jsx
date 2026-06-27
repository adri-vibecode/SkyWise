import { motion, useInView, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useWeather } from '@/store/weather'
import { VariableProximity } from '@/components/effects/VariableProximity'

function windDirLabel(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']
  return dirs[Math.round((deg ?? 0) / 22.5) % 16]
}

export function WindBiome() {
  const { weather } = useWeather()
  const c = weather.data?.current
  const ref = useRef(null)
  const containerRef = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const speed = c?.wind_speed ?? 0
  const deg   = c?.wind_dir  ?? 0

  // Spring-animated rotation for smooth needle movement.
  // useSpring(plainNumber) works in Framer Motion 12 — creates an internal MotionValue.
  const springDeg = useSpring(deg, { stiffness: 60, damping: 18 })
  // SVG rotate transform string, pivoted at centre (100,100)
  const rotateSvg = useTransform(springDeg, (v) => `rotate(${v}, 100, 100)`)

  // Cardinal tick marks at every 45°
  const ticks = [0, 45, 90, 135, 180, 225, 270, 315]

  return (
    <section className="biome" id="biome-6" ref={ref}>
      {/* Dark overlay for text readability */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(6,12,31,0.38) 0%, transparent 100%)', pointerEvents: 'none', zIndex: 0 }}/>
      <div
        ref={containerRef}
        style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 60, flexWrap: 'wrap', justifyContent: 'center', padding: '0 20px' }}
      >
        {/* ── Compass ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, ease: [0.16,1,0.3,1] }}
        >
          {/*
            All SVG coordinates: viewBox 0 0 200 200, centre = (100,100).
            Arrow: base at (100,100), tip at (100, 22).
            Rotation pivot explicitly at cx=100 cy=100 via SVG rotate() —
            avoids the CSS transform-origin-in-SVG-user-units bug that was
            making the needle pivot off-centre.
          */}
          <svg viewBox="0 0 200 200" width="280" height="280" style={{ overflow: 'visible' }}>
            {/* Outer ring */}
            <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-accent)" strokeOpacity="0.22" strokeWidth="1.5"/>
            {/* Inner dashed ring */}
            <circle cx="100" cy="100" r="66" fill="none" stroke="var(--color-accent)" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 7"/>
            {/* Hub fill */}
            <circle cx="100" cy="100" r="5" fill="var(--color-accent)" fillOpacity="0.35"/>

            {/* Cardinal tick marks */}
            {ticks.map((t) => {
              const a = (t - 90) * Math.PI / 180
              const x1 = 100 + 86 * Math.cos(a)
              const y1 = 100 + 86 * Math.sin(a)
              const x2 = 100 + (t % 90 === 0 ? 74 : 80) * Math.cos(a)
              const y2 = 100 + (t % 90 === 0 ? 74 : 80) * Math.sin(a)
              return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="var(--color-accent)" strokeOpacity={t % 90 === 0 ? 0.5 : 0.25} strokeWidth={t % 90 === 0 ? 2 : 1}/>
            })}

            {/* Cardinal labels */}
            {['N','E','S','W'].map((dir, i) => {
              const a = (i * 90 - 90) * Math.PI / 180
              return (
                <text key={dir}
                  x={100 + 78 * Math.cos(a)}
                  y={100 + 78 * Math.sin(a)}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="13" fill="var(--color-base)" fontFamily="var(--font-mono)" fontWeight="700"
                  fillOpacity="0.85"
                >{dir}</text>
              )
            })}

            {/* ── Animated needle — pivot exactly at SVG centre (100,100) ──
                motion.g with a MotionValue on the SVG `transform` attribute is
                the correct cross-browser way to animate SVG rotations. CSS
                `rotate` and `transform-origin` on SVG elements have inconsistent
                browser support. The SVG rotate(angle,cx,cy) form explicitly sets
                the pivot point in SVG user-units (100,100 = centre of viewBox).
            */}
            <motion.g transform={rotateSvg}>
                {/* North (pointing) half — accent color */}
                <polygon
                  points="100,22 95,100 105,100"
                  fill="var(--color-accent)"
                  fillOpacity="0.95"
                />
                {/* South (tail) half — muted */}
                <polygon
                  points="100,178 95,100 105,100"
                  fill="var(--color-base-70)"
                  fillOpacity="0.35"
                />
                {/* Centre cap */}
                <circle cx="100" cy="100" r="6" fill="var(--color-base)" fillOpacity="0.9"/>
                <circle cx="100" cy="100" r="3" fill="var(--color-accent)"/>
            </motion.g>
          </svg>
        </motion.div>

        {/* ── Info ── */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16,1,0.3,1] }}
        >
          <VariableProximity
            label="Atmospheric Currents"
            containerRef={containerRef}
            className="label"
            fromFontWeight={500}
            toFontWeight={800}
            radius={200}
            style={{ marginBottom: 14 }}
          />
          <div className="display-md mono" style={{ marginBottom: 8 }}>
            {Math.round(speed)} <span style={{ fontSize: '.4em', color: 'var(--color-base-70)' }}>km/h</span>
          </div>
          <p className="body-text" style={{ color: 'var(--color-base-70)', marginBottom: 24 }}>
            Blowing from the {windDirLabel(deg)}{' '}
            {speed > 30 ? '— strong gusts possible' : speed > 15 ? '— moderate breeze' : '— calm conditions'}.
          </p>
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="glass interactive" style={{ padding: '14px 18px' }}>
              <div className="label" style={{ fontSize: 12 }}>Gusts</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-accent2)', marginTop: 6 }}>
                {Math.round(c?.wind_gusts || 0)} km/h
              </div>
            </div>
            <div className="glass interactive" style={{ padding: '14px 18px' }}>
              <div className="label" style={{ fontSize: 12 }}>Direction</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-base)', marginTop: 6 }}>
                {windDirLabel(deg)}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
