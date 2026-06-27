import { useState, useEffect } from 'react'
import Lottie from 'lottie-react'
import loaderAnimation from '@/assets/loader-neon.json'

export function LoadingScreen() {
  const [fadeOut, setFadeOut] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setFadeOut(true), 2200)
    const t2 = setTimeout(() => setHidden(true), 3000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  if (hidden) return null

  return (
    <div className={`loading-screen ${fadeOut ? 'fade-out' : ''}`}>
      <div className="loading-logo">SkyWise</div>
      <div style={{ width: 260, filter: 'drop-shadow(0 0 18px rgba(57,255,20,.55))' }}>
        <Lottie animationData={loaderAnimation} loop autoplay/>
      </div>
      <div className="loading-text">Charting the atmosphere</div>
    </div>
  )
}
