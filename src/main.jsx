
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App.jsx'
import { WeatherProvider } from '@/store/weather'
import './index.css'

// @react-three/fiber@9.6.1 internally instantiates THREE.Clock() in its store
// (see node_modules/@react-three/fiber/dist/events-*.esm.js) to drive useFrame
// timing. Newer three.js (0.184) flags THREE.Clock as deprecated in favor of
// THREE.Timer, but fiber has not migrated yet as of this version. This is a
// library-internal call we don't control and can't safely patch (would be
// overwritten on every npm install). The warning is purely informational —
// THREE.Clock still works correctly — so it's filtered here at the console
// level rather than left to alarm users for something with zero functional
// impact. Every other console.warn passes through unchanged.
const originalWarn = console.warn
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('THREE.Clock') && args[0].includes('deprecated')) {
    return
  }
  originalWarn(...args)
}

const queryClient = new QueryClient()

// Note: StrictMode is intentionally omitted. It double-invokes effects in dev,
// which double-creates/tears-down the WebGL context on mount and is a common
// source of spurious "WebGLRenderer: Context Lost" warnings with R3F.
ReactDOM.createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={queryClient}>
    <WeatherProvider>
      <App/>
    </WeatherProvider>
  </QueryClientProvider>
)
