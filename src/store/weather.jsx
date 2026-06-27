import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getWeather, geoSearch } from '@/api/weather'

const Ctx = createContext(null)

const DEFAULT_CITY = { name: 'Guskara', country: 'India', lat: 23.50, lon: 87.75, timezone: 'Asia/Kolkata' }

export function WeatherProvider({ children }) {
  const [city, setCity] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sw-city')) || DEFAULT_CITY }
    catch { return DEFAULT_CITY }
  })
  const [unit, setUnit] = useState(() => localStorage.getItem('sw-unit') || 'C')
  const [activeSection, setActiveSection] = useState(0)

  useEffect(() => { localStorage.setItem('sw-city', JSON.stringify(city)) }, [city])
  useEffect(() => { localStorage.setItem('sw-unit', unit) }, [unit])

  const weather = useQuery({
    queryKey: ['weather', city.lat, city.lon],
    queryFn: () => getWeather(city.lat, city.lon, city.name, city.country, city.timezone),
    staleTime: 1000 * 60 * 10,
    gcTime:    1000 * 60 * 30,
    retry: 2,
    refetchOnWindowFocus: false,
  })

  const T = useCallback((c) => {
    if (c == null) return '—'
    return unit === 'F' ? Math.round(c * 9/5 + 32) : Math.round(c)
  }, [unit])

  const Ts = unit === 'C' ? '°C' : '°F'

  // Geolocation on mount — reverse-geocode so name/country/timezone match the new coords
  useEffect(() => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lon } = pos.coords
        try {
          const r = await fetch(
            `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en&format=json`
          )
          const data = await r.json()
          const hit = data?.results?.[0]
          setCity({
            name: hit?.name || 'Current Location',
            country: hit?.country || '',
            lat,
            lon,
            timezone: hit?.timezone || 'auto',
          })
        } catch {
          // Reverse geocode failed — still use accurate coords with a generic label
          setCity(prev => ({ ...prev, name: 'Current Location', lat, lon }))
        }
      },
      () => {}, // user denied / unavailable — silently keep default city
      { timeout: 8000, maximumAge: 1000 * 60 * 10 }
    )
  }, [])

  return (
    <Ctx.Provider value={{ city, setCity, unit, setUnit, T, Ts, weather, activeSection, setActiveSection }}>
      {children}
    </Ctx.Provider>
  )
}

export const useWeather = () => useContext(Ctx)
