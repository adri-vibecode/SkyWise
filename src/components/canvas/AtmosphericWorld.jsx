import { useRef, useMemo, useCallback, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, Sparkles, Float } from '@react-three/drei'
import * as THREE from 'three'
import { useWeather } from '@/store/weather'
import { sceneType } from '@/api/weather'

// ── Atmospheric sky shader ────────────────────────────────
function AtmosphericSky({ scrollT, scene }) {
  const mesh = useRef()
  const mat  = useRef()

  const uniforms = useMemo(() => ({
    uTime:     { value: 0 },
    uScroll:   { value: 0 },
    uSunrise:  { value: new THREE.Color('#ff6b35') },
    uDay:      { value: new THREE.Color('#1a6eaa') },
    uStorm:    { value: new THREE.Color('#1e2340') },
    uNight:    { value: new THREE.Color('#060c1f') },
    uSnow:     { value: new THREE.Color('#2a3a5c') },
    uAurora:   { value: new THREE.Color('#0a1a2e') },
  }), [])

  useFrame(({ clock }) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value = clock.elapsedTime
    mat.current.uniforms.uScroll.value = THREE.MathUtils.lerp(
      mat.current.uniforms.uScroll.value, scrollT, 0.04
    )
  })

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPos;
    void main() {
      vUv = uv;
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `

  const fragmentShader = `
    uniform float uTime;
    uniform float uScroll;
    uniform vec3 uSunrise;
    uniform vec3 uDay;
    uniform vec3 uStorm;
    uniform vec3 uNight;
    uniform vec3 uSnow;
    uniform vec3 uAurora;
    varying vec2 vUv;
    varying vec3 vPos;

    vec3 getSkyColor(float s, vec2 uv) {
      // 0-0.1: sunrise (orange/pink)
      // 0.1-0.3: golden day
      // 0.3-0.5: storm building
      // 0.5-0.65: deep storm
      // 0.65-0.8: snow/cold
      // 0.8-0.9: aurora
      // 0.9-1.0: space/night
      vec3 col;
      float horizon = smoothstep(0.0, 0.6, uv.y);

      if (s < 0.12) {
        float t = s / 0.12;
        vec3 base = mix(vec3(0.95,0.38,0.18), vec3(0.98,0.72,0.35), t);
        vec3 sky  = mix(vec3(0.55,0.22,0.45), vec3(0.2,0.5,0.8), t);
        col = mix(base, sky, horizon);
      } else if (s < 0.32) {
        float t = (s-0.12)/0.20;
        vec3 base = mix(vec3(0.8,0.55,0.2), vec3(0.45,0.75,0.92), t);
        vec3 sky  = mix(vec3(0.2,0.5,0.8), vec3(0.06,0.3,0.7), t);
        col = mix(base, sky, horizon);
      } else if (s < 0.55) {
        float t = (s-0.32)/0.23;
        vec3 base = mix(vec3(0.2,0.35,0.6), vec3(0.1,0.15,0.32), t);
        vec3 sky  = mix(vec3(0.06,0.25,0.6), vec3(0.04,0.08,0.22), t);
        col = mix(base, sky, horizon);
      } else if (s < 0.7) {
        float t = (s-0.55)/0.15;
        col = mix(vec3(0.08,0.12,0.28), vec3(0.14,0.22,0.38), t * horizon);
        col = mix(col, vec3(0.06,0.1,0.25), 1.0 - t);
      } else if (s < 0.85) {
        float t = (s-0.7)/0.15;
        vec3 auroraBase = mix(vec3(0.02,0.08,0.18), vec3(0.0,0.04,0.12), horizon);
        vec3 auroraGlow = vec3(0.0, 0.5+sin(uTime*0.5)*0.1, 0.4) * (1.0-horizon) * t;
        col = auroraBase + auroraGlow;
      } else {
        float t = (s-0.85)/0.15;
        col = mix(vec3(0.0,0.04,0.12), vec3(0.02,0.02,0.08), t);
      }

      // Subtle gradient
      col += vec3(0.02,0.04,0.08) * (1.0-uv.y);
      return col;
    }

    // Simple noise
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p);
      vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
    }

    void main() {
      vec2 uv = vUv;
      vec3 sky = getSkyColor(uScroll, uv);

      // Cloud wisps
      float cloud1 = noise(uv * vec2(3.0,2.0) + vec2(uTime * 0.02, 0.0));
      float cloud2 = noise(uv * vec2(5.0,3.0) - vec2(uTime * 0.015, 0.1));
      float clouds = pow(cloud1 * cloud2, 0.8) * smoothstep(0.4, 0.7, uv.y) * 0.15;

      // Storm lightning flicker
      float lightning = 0.0;
      if (uScroll > 0.32 && uScroll < 0.65) {
        float lFlash = step(0.98, sin(uTime * 7.3 + 1.4) * sin(uTime * 3.1));
        lightning = lFlash * 0.15 * smoothstep(0.32, 0.45, uScroll);
      }

      // Aurora ribbons
      if (uScroll > 0.7 && uScroll < 0.88) {
        float rib = sin(uv.x * 8.0 + uTime * 0.8) * 0.5 + 0.5;
        float aur = smoothstep(0.45, 0.7, uv.y) * rib * (uScroll-0.7)/0.18;
        sky += vec3(0.0, aur * 0.6, aur * 0.4);
      }

      // Stars
      if (uScroll > 0.8) {
        float star = step(0.997, hash(floor(uv * 200.0)));
        sky += star * vec3(0.8,0.9,1.0) * (uScroll-0.8)/0.2;
      }

      gl_FragColor = vec4(sky + clouds + lightning, 1.0);
    }
  `

  return (
    <mesh ref={mesh} position={[0, 0, -50]} scale={[200, 120, 1]}>
      <planeGeometry args={[1, 1, 1, 1]}/>
      <shaderMaterial
        ref={mat}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  )
}

// ── Procedural cloud puff (no external texture — built from spheres) ──
function CloudPuff({ position, scale = 1, color = '#ffffff', opacity = 0.7 }) {
  // Each puff is a cluster of soft spheres — classic low-poly cloud trick.
  // Increased lump count and size for a denser, more voluminous cloud.
  const lumps = useMemo(() => {
    const n = 8 + Math.floor(Math.random() * 4)
    return Array.from({ length: n }, (_, i) => ({
      pos: [
        (Math.random() - 0.5) * 3.6,
        (Math.random() - 0.5) * 1.1,
        (Math.random() - 0.5) * 1.9,
      ],
      r: 1.0 + Math.random() * 0.85,
    }))
  }, [])

  return (
    <group position={position} scale={scale}>
      {lumps.map((l, i) => (
        <mesh key={i} position={l.pos}>
          <sphereGeometry args={[l.r, 8, 8]}/>
          <meshStandardMaterial
            color={color}
            transparent
            opacity={opacity}
            roughness={1}
            depthWrite={false}
            fog={true}
          />
        </mesh>
      ))}
    </group>
  )
}

// ── Volumetric clouds layer ───────────────────────────────
function CloudLayer({ scrollT, y = 0, opacity = 0.8 }) {
  const group = useRef()
  useFrame(({ clock }) => {
    if (!group.current) return
    // Faster drift than before (0.05->0.12, 0.08->0.18) per "move a bit more"
    group.current.position.x = Math.sin(clock.elapsedTime * 0.09) * 4
    group.current.position.y = y + Math.sin(clock.elapsedTime * 0.13) * 0.5
  })

  const cloudColor = scrollT < 0.35 ? '#ffffff' : scrollT < 0.6 ? '#8899bb' : '#445566'
  const puffOpacity = Math.min(0.72, opacity * (0.55 + scrollT * 0.4))

  return (
    <group ref={group}>
      {[...Array(9)].map((_, i) => (
        <CloudPuff
          key={i}
          position={[
            (i - 4.5) * 14 + Math.sin(i * 1.3) * 5,
            Math.cos(i * 0.7) * 3,
            -20 + Math.sin(i * 0.9) * 8,
          ]}
          scale={3.0 + (i % 3) * 0.5}
          opacity={puffOpacity}
          color={cloudColor}
        />
      ))}
    </group>
  )
}

// ── Rain particles ────────────────────────────────────────
function RainSystem({ intensity = 1, active }) {
  const ref = useRef()
  const count = 800

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i*3]   = (Math.random() - 0.5) * 80
      arr[i*3+1] = Math.random() * 60 - 10
      arr[i*3+2] = (Math.random() - 0.5) * 40 - 10
    }
    return arr
  }, [])

  useFrame((_, delta) => {
    if (!ref.current || !active) return
    const pos = ref.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      pos[i*3+1] -= delta * 25 * intensity
      if (pos[i*3+1] < -30) {
        pos[i*3+1] = 30
        pos[i*3]   = (Math.random() - 0.5) * 80
        pos[i*3+2] = (Math.random() - 0.5) * 40 - 10
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  if (!active) return null

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]}/>
      </bufferGeometry>
      <pointsMaterial
        color="#88ccff" size={0.08} transparent opacity={0.6}
        sizeAttenuation depthWrite={false}
      />
    </points>
  )
}

// ── Snow particles ────────────────────────────────────────
function SnowSystem({ active }) {
  const ref = useRef()
  const count = 600

  const { positions, offsets } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const offsets   = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i*3]   = (Math.random() - 0.5) * 80
      positions[i*3+1] = Math.random() * 50 - 5
      positions[i*3+2] = (Math.random() - 0.5) * 40 - 10
      offsets[i]       = Math.random() * Math.PI * 2
    }
    return { positions, offsets }
  }, [])

  useFrame(({ clock }, delta) => {
    if (!ref.current || !active) return
    const pos = ref.current.geometry.attributes.position.array
    const t   = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      pos[i*3]   += Math.sin(t * 0.5 + offsets[i]) * delta * 0.4
      pos[i*3+1] -= delta * 3
      if (pos[i*3+1] < -25) {
        pos[i*3+1] = 30
        pos[i*3]   = (Math.random() - 0.5) * 80
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  if (!active) return null

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]}/>
      </bufferGeometry>
      <pointsMaterial
        color="#ddeeff" size={0.18} transparent opacity={0.75}
        sizeAttenuation depthWrite={false}
      />
    </points>
  )
}

// ── Lightning bolt ────────────────────────────────────────
function Lightning({ active }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const flash = Math.sin(clock.elapsedTime * 11.3) > 0.97 && active
    ref.current.visible = flash
  })
  return (
    <mesh ref={ref} position={[10, 15, -15]}>
      <boxGeometry args={[0.06, 20, 0.06]}/>
      <meshBasicMaterial color="#aaddff" transparent opacity={0.9}/>
    </mesh>
  )
}

// ── Aurora ribbons ────────────────────────────────────────
function AuroraRibbons({ active }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current || !active) return
    ref.current.children.forEach((child, i) => {
      child.material.opacity = (Math.sin(clock.elapsedTime * 0.7 + i * 1.4) * 0.5 + 0.5) * 0.45
    })
  })

  const colors = ['#00ffb3', '#00ccff', '#88ff44', '#ff44cc']
  if (!active) return null
  return (
    <group ref={ref}>
      {colors.map((color, i) => (
        <mesh key={i} position={[(i - 2) * 12, 10 + i * 3, -25]} rotation={[0, 0, Math.PI * 0.05 * i]}>
          <planeGeometry args={[40, 2 + i]}/>
          <meshBasicMaterial color={color} transparent opacity={0.3} side={THREE.DoubleSide}/>
        </mesh>
      ))}
    </group>
  )
}

// ── Camera drift ──────────────────────────────────────────
function CameraDrift({ scrollT }) {
  const { camera } = useThree()
  useFrame(({ clock }) => {
    // Subtle breathing drift
    const t = clock.elapsedTime
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, Math.sin(t * 0.15) * 2, 0.02)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, Math.cos(t * 0.12) * 1 + scrollT * -3, 0.025)
    camera.rotation.z = Math.sin(t * 0.08) * 0.006
  })
  return null
}

// ── Ambient particles ─────────────────────────────────────
function AmbientParticles({ scrollT }) {
  const col = scrollT < 0.3 ? '#88ccff' : scrollT < 0.6 ? '#4466aa' : scrollT < 0.85 ? '#00ffb3' : '#aaaaff'
  return (
    <Sparkles
      count={120}
      scale={[60, 40, 30]}
      size={1.2}
      speed={0.3}
      opacity={0.5}
      color={col}
    />
  )
}

// ── Main world scene ──────────────────────────────────────
function WorldScene({ scrollT, weatherData }) {
  const scene = weatherData ? sceneType(weatherData.current.weather_code, weatherData.current.is_day) : 'clear_day'
  const isRain = scrollT > 0.3 && scrollT < 0.62
  const isStorm = scrollT > 0.45 && scrollT < 0.65
  const isSnow = scrollT > 0.6 && scrollT < 0.78
  const isAurora = scrollT > 0.75 && scrollT < 0.92

  return (
    <>
      <CameraDrift scrollT={scrollT}/>
      <AtmosphericSky scrollT={scrollT} scene={scene}/>

      {/* Lighting */}
      <ambientLight intensity={scrollT < 0.5 ? 0.7 : 0.3}/>
      <directionalLight
        position={[10, 20, 5]}
        intensity={scrollT < 0.3 ? 1.8 : scrollT < 0.6 ? 0.5 : 0.15}
        color={scrollT < 0.15 ? '#ffaa44' : '#ffffff'}
      />
      <pointLight position={[-8, 4, 2]} intensity={0.4} color="#4db8ff"/>

      {/* Clouds */}
      <CloudLayer scrollT={scrollT} y={3} opacity={scrollT < 0.5 ? 0.52 : 0.32}/>
      <CloudLayer scrollT={scrollT} y={-1} opacity={0.28}/>

      {/* Weather effects */}
      <RainSystem active={isRain} intensity={isStorm ? 2 : 1}/>
      <SnowSystem active={isSnow}/>
      <Lightning active={isStorm}/>
      <AuroraRibbons active={isAurora}/>

      {/* Star field */}
      {scrollT > 0.7 && (
        <Stars radius={120} depth={60} count={3000} factor={5} saturation={0.4} fade speed={0.5}/>
      )}

      {/* Ambient particles */}
      <AmbientParticles scrollT={scrollT}/>
    </>
  )
}

// ── Canvas wrapper ────────────────────────────────────────
export default function AtmosphericWorld({ scrollT }) {
  const { weather } = useWeather()
  const weatherData = weather.data
  const canvasWrapRef = useRef(null)

  const handleCreated = useCallback(({ gl }) => {
    const canvasEl = gl.domElement
    const onLost = (e) => {
      e.preventDefault()
      console.warn('WebGL context lost — will auto-restore.')
    }
    const onRestored = () => {
      console.info('WebGL context restored.')
    }
    canvasEl.addEventListener('webglcontextlost', onLost, false)
    canvasEl.addEventListener('webglcontextrestored', onRestored, false)
  }, [])

  return (
    <div id="canvas-root" ref={canvasWrapRef}>
      <Canvas
        camera={{ position: [0, 2, 20], fov: 65, near: 0.1, far: 500 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        onCreated={handleCreated}
      >
        <Suspense fallback={null}>
          <WorldScene scrollT={scrollT} weatherData={weatherData}/>
        </Suspense>
      </Canvas>
    </div>
  )
}
