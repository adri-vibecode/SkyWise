const WA_KEY = '36e3ede7e0eb4cdd8c1190052261306'

export async function geoSearch(query) {
  const r = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
  )
  const d = await r.json()
  return d.results || []
}

export async function getWeather(lat, lon, name, country, timezone = 'auto') {
  const tz = encodeURIComponent(timezone)
  const [omRes, waRes] = await Promise.allSettled([
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,` +
      `weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,precipitation` +
      `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,` +
      `wind_speed_10m,cloud_cover,uv_index,apparent_temperature` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,` +
      `apparent_temperature_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,` +
      `wind_speed_10m_max,uv_index_max` +
      `&wind_speed_unit=kmh&timezone=${tz}&forecast_days=7`
    ).then(r => r.json()),
    fetch(`https://api.weatherapi.com/v1/forecast.json?key=${WA_KEY}&q=${lat},${lon}&days=1&aqi=yes`)
      .then(r => r.json()).catch(() => null)
  ])

  const om = omRes.status === 'fulfilled' ? omRes.value : null
  const wa = waRes.status === 'fulfilled' ? waRes.value : null
  if (!om?.current) throw new Error('Weather unavailable')

  const c = om.current
  // Open-Meteo returns hourly.time as NAIVE local strings in the requested
  // city's timezone (e.g. "2026-06-20T14:00", no UTC offset). new Date(...)
  // on a naive string is parsed as the BROWSER's local time, not the city's.
  // Comparing that against new Date().getHours() (the browser's current hour)
  // breaks whenever the browser's timezone differs from the searched city's —
  // which is the normal case. Instead, find "now" inside the city's own
  // timeline by string-matching om.current.time (also naive, same timezone)
  // against om.hourly.time, so both sides of the comparison are in the same
  // frame of reference.
  const currentTimeStr = c.time // e.g. "2026-06-20T14:00", naive, city-local
  let si = om.hourly.time.findIndex(t => t >= currentTimeStr)
  if (si === -1) si = 0

  const hourly = Array.from({ length: 24 }, (_, k) => {
    const i = si + k
    if (i >= om.hourly.time.length) return null
    return {
      time: om.hourly.time[i],
      temp: om.hourly.temperature_2m[i],
      feels: om.hourly.apparent_temperature[i],
      humidity: om.hourly.relative_humidity_2m[i],
      precip_prob: om.hourly.precipitation_probability[i],
      weather_code: om.hourly.weather_code[i],
      wind: om.hourly.wind_speed_10m[i],
      cloud: om.hourly.cloud_cover[i],
      uv: om.hourly.uv_index[i],
    }
  }).filter(Boolean)

  const daily = om.daily.time.map((date, i) => ({
    date,
    weather_code: om.daily.weather_code[i],
    temp_max: om.daily.temperature_2m_max[i],
    temp_min: om.daily.temperature_2m_min[i],
    feels_max: om.daily.apparent_temperature_max[i],
    feels_min: om.daily.apparent_temperature_min[i],
    sunrise: om.daily.sunrise[i],
    sunset: om.daily.sunset[i],
    precip: om.daily.precipitation_sum[i],
    precip_prob: om.daily.precipitation_probability_max[i],
    wind_max: om.daily.wind_speed_10m_max[i],
    uv_max: om.daily.uv_index_max[i],
  }))

  const aq = wa?.current?.air_quality || {}
  const waIcon = wa?.current?.condition?.icon
  const icon = waIcon
    ? (waIcon.startsWith('//') ? 'https:' + waIcon : waIcon).replace('64x64', '128x128')
    : null

  return {
    location: { name, country, lat, lon, timezone: om.timezone, localtime: new Date().toLocaleString('en-US', { timeZone: om.timezone }) },
    current: {
      temp: c.temperature_2m,
      feels: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      weather_code: c.weather_code,
      is_day: c.is_day,
      wind_speed: c.wind_speed_10m,
      wind_dir: c.wind_direction_10m,
      wind_gusts: c.wind_gusts_10m,
      cloud: c.cloud_cover,
      pressure: c.pressure_msl,
      precip: c.precipitation,
      uv: c.uv_index,
      condition: wa?.current?.condition?.text || wmoText(c.weather_code),
      icon,
    },
    aqi: {
      index: aq['us-epa-index'] || null,
      pm25: aq.pm2_5 || null,
      pm10: aq.pm10 || null,
      o3: aq.o3 || null,
      no2: aq.no2 || null,
      co: aq.co || null,
    },
    hourly,
    daily,
  }
}

export function wmoText(code) {
  const m = {
    0:'Clear sky', 1:'Mainly clear', 2:'Partly cloudy', 3:'Overcast',
    45:'Fog', 48:'Icy fog', 51:'Light drizzle', 53:'Drizzle', 55:'Heavy drizzle',
    61:'Light rain', 63:'Moderate rain', 65:'Heavy rain',
    71:'Light snow', 73:'Moderate snow', 75:'Heavy snow', 77:'Snow grains',
    80:'Light showers', 81:'Showers', 82:'Violent showers',
    85:'Snow showers', 86:'Heavy snow showers',
    95:'Thunderstorm', 96:'Thunderstorm w/ hail', 99:'Severe thunderstorm',
  }
  return m[code] || 'Unknown'
}

export function wmoEmoji(code, isDay = 1) {
  if (code === 0) return isDay ? '☀️' : '🌙'
  if (code <= 2)  return isDay ? '🌤️' : '🌙'
  if (code === 3) return '☁️'
  if (code <= 48) return '🌫️'
  if (code <= 55) return '🌦️'
  if (code <= 65) return '🌧️'
  if (code <= 77) return '❄️'
  if (code <= 82) return '🌧️'
  if (code <= 86) return '🌨️'
  return '⛈️'
}

// Map weather code → atmospheric scene type for Three.js
export function sceneType(code, isDay = 1) {
  if (code === 0 && isDay)  return 'clear_day'
  if (code === 0 && !isDay) return 'clear_night'
  if (code <= 2)  return 'partly_cloudy'
  if (code === 3) return 'overcast'
  if (code <= 48) return 'fog'
  if (code <= 65) return 'rain'
  if (code <= 77) return 'snow'
  if (code <= 82) return 'heavy_rain'
  if (code >= 95) return 'storm'
  return 'partly_cloudy'
}
