import { useState, useEffect, useCallback } from 'react'
import { useMotionValue } from 'framer-motion'
import AtmosphericWorld from '@/components/canvas/AtmosphericWorld'
import { CanvasErrorBoundary } from '@/components/ui/CanvasErrorBoundary'
import { Dock } from '@/components/ui/Dock'
import { LoadingScreen } from '@/components/ui/LoadingScreen'
import { HeroBiome }    from '@/components/biomes/HeroBiome'
import { AQIBiome }     from '@/components/biomes/AQIBiome'
import { TempBiome }    from '@/components/biomes/TempBiome'
import { RainBiome }    from '@/components/biomes/RainBiome'
import { HourlyBiome }  from '@/components/biomes/HourlyBiome'
import { WeeklyBiome }  from '@/components/biomes/WeeklyBiome'
import { WindBiome }    from '@/components/biomes/WindBiome'
import { AuroraBiome }  from '@/components/biomes/AuroraBiome'
import { ScrollProgress } from '@/components/ui/ScrollProgress'
import { useWeather } from '@/store/weather'

export default function App() {
  const [scrollT, setScrollT] = useState(0)
  const scrollTMv = useMotionValue(0)
  const { setActiveSection, weather } = useWeather()

  useEffect(() => {
    let raf = null
    const handleScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const t = max > 0 ? window.scrollY / max : 0
        const clamped = Math.min(1, Math.max(0, t))
        setScrollT(clamped)
        scrollTMv.set(clamped)
        raf = null
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [scrollTMv])

  // IntersectionObserver to track active dock section.
  // Re-attached whenever loading state flips, since biome sections resize
  // once weather data arrives (skeleton -> real content), which can otherwise
  // leave the observer watching stale geometry.
  useEffect(() => {
    const sections = document.querySelectorAll('.biome')
    if (!sections.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            const id = parseInt(entry.target.id.replace('biome-', ''), 10)
            if (!Number.isNaN(id)) setActiveSection(id)
          }
        })
      },
      { threshold: [0.5] }
    )
    sections.forEach(s => obs.observe(s))
    return () => obs.disconnect()
  }, [setActiveSection, weather.isLoading])

  const navigateTo = useCallback((id) => {
    const el = document.getElementById(`biome-${id}`)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <>
      <ScrollProgress/>
      <LoadingScreen/>
      <CanvasErrorBoundary>
        <AtmosphericWorld scrollT={scrollT}/>
      </CanvasErrorBoundary>

      <div id="scroll-content">
        <HeroBiome scrollTMv={scrollTMv}/>
        <AQIBiome/>
        <TempBiome/>
        <RainBiome/>
        <HourlyBiome/>
        <WeeklyBiome/>
        <WindBiome/>
        <AuroraBiome/>
      </div>

      <Dock onNavigate={navigateTo}/>
    </>
  )
}
