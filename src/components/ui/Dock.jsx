import { motion } from 'framer-motion'
import { useWeather } from '@/store/weather'

const SECTIONS = [
  { id: 0, icon: '🌅', label: 'Sky',       tip: 'Current Weather' },
  { id: 1, icon: '💨', label: 'Air',        tip: 'Air Quality' },
  { id: 2, icon: '🌡️', label: 'Temp',      tip: 'Temperature' },
  { id: 3, icon: '🌧️', label: 'Rain',      tip: 'Precipitation' },
  { id: 4, icon: '🕐', label: 'Hours',      tip: 'Hourly Forecast' },
  { id: 5, icon: '📅', label: 'Week',       tip: '7-Day Forecast' },
  { id: 6, icon: '🌬️', label: 'Wind',      tip: 'Wind Patterns' },
  { id: 7, icon: '🌟', label: 'Aurora',     tip: 'Night Sky' },
]

export function Dock({ onNavigate }) {
  const { activeSection, setActiveSection } = useWeather()

  const handleClick = (id) => {
    setActiveSection(id)
    onNavigate(id)
  }

  return (
    <motion.nav
      className="dock"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.8, duration: 0.7, ease: [0.16,1,0.3,1] }}
    >
      {SECTIONS.map(({ id, icon, label, tip }) => (
        <motion.button
          key={id}
          className={`dock-item interactive ${activeSection === id ? 'active' : ''}`}
          onClick={() => handleClick(id)}
          whileTap={{ scale: 0.92 }}
        >
          <span className="dock-tooltip">{tip}</span>
          <span className="dock-icon">{icon}</span>
          <span className="dock-label">{label}</span>
        </motion.button>
      ))}
    </motion.nav>
  )
}
