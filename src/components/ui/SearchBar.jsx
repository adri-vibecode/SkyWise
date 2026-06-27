import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { geoSearch } from '@/api/weather'
import { useWeather } from '@/store/weather'

export function SearchBar() {
  const { setCity } = useWeather()
  const [input, setInput]   = useState('')
  const [query, setQuery]   = useState('')
  const [open, setOpen]     = useState(false)
  const [searching, setSearching] = useState(false)
  const ref   = useRef(null)
  const timer = useRef(null)

  const { data: results = [], refetch, isFetching } = useQuery({
    queryKey: ['geo', query],
    queryFn: () => geoSearch(query),
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 60,
  })

  // Debounced search as the user types
  useEffect(() => {
    clearTimeout(timer.current)
    if (input.length < 2) { setQuery(''); setOpen(false); return }
    timer.current = setTimeout(() => { setQuery(input); setOpen(true) }, 320)
    return () => clearTimeout(timer.current)
  }, [input])

  useEffect(() => {
    if (results.length > 0 && query) setOpen(true)
  }, [results, query])

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const select = useCallback((r) => {
    setCity({ name: r.name, country: r.country || r.admin1 || '', lat: r.latitude, lon: r.longitude, timezone: r.timezone })
    setInput(''); setQuery(''); setOpen(false)
  }, [setCity])

  // Fires an immediate, non-debounced lookup — used by the Go button and Enter
  // key so a fast type-then-submit doesn't depend on the 320ms debounce having
  // already resolved (that race was the original "search button doesn't work" bug).
  const runImmediateSearch = useCallback(async () => {
    const v = input.trim()
    if (v.length < 2) return
    clearTimeout(timer.current)
    setSearching(true)
    try {
      // If the debounced query already matches, reuse cached results via refetch;
      // otherwise set query directly so the useQuery call fires for this value.
      if (v === query) {
        const r = await refetch()
        const list = r.data || []
        if (list[0]) select(list[0])
        else setOpen(true)
      } else {
        setQuery(v)
        const list = await geoSearch(v)
        if (list[0]) select(list[0])
        else setOpen(true)
      }
    } catch (err) {
      console.error('City search failed:', err)
    } finally {
      setSearching(false)
    }
  }, [input, query, refetch, select])

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', maxWidth: 380 }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        background: 'var(--glass-bg, rgba(6,12,31,.65))',
        border: '1px solid color-mix(in srgb, var(--color-accent) 30%, transparent)',
        borderRadius: 100,
        backdropFilter: 'blur(20px)',
        transition: 'border-color .2s, box-shadow .2s',
      }}>
        <span style={{ padding: '0 14px', opacity: .5, fontSize: 14 }}>🔍</span>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && runImmediateSearch()}
          placeholder="Search city…"
          style={{
            flex: 1, background: 'none', border: 'none', outline: 'none',
            color: 'var(--color-base)', fontSize: 14, padding: '13px 0',
          }}
        />
        <button
          type="button"
          onClick={runImmediateSearch}
          disabled={searching || isFetching || input.trim().length < 2}
          style={{
            background: 'var(--color-accent)', border: 'none', borderRadius: 100,
            color: '#060c1f', fontSize: 12, fontWeight: 700,
            padding: '8px 18px', margin: 4,
            cursor: (searching || isFetching || input.trim().length < 2) ? 'not-allowed' : 'pointer',
            opacity: (searching || isFetching || input.trim().length < 2) ? 0.5 : 1,
            letterSpacing: '.02em',
          }}
        >{searching || isFetching ? '…' : 'Go'}</button>
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || (query.length >= 2 && !isFetching && !searching)) && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: .97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: .97 }}
            transition={{ duration: .18 }}
            style={{
              position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
              background: 'var(--glass-bg, rgba(6,12,31,.92))', border: '1px solid color-mix(in srgb, var(--color-accent) 28%, transparent)',
              borderRadius: 12, padding: 5, zIndex: 400,
              boxShadow: '0 16px 48px rgba(0,0,0,.6)',
              backdropFilter: 'blur(24px)',
            }}
          >
            {results.length === 0 ? (
              <div style={{ padding: '14px 12px', fontSize: 12, color: 'var(--color-base-70)', textAlign: 'center' }}>
                No cities found for "{input.trim() || query}"
              </div>
            ) : results.slice(0, 5).map((r, i) => (
              <motion.button
                key={i}
                onClick={() => select(r)}
                whileHover={{ background: 'rgba(128,128,128,.12)' }}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', padding: '9px 12px', borderRadius: 8,
                  border: 'none', background: 'none', color: 'inherit',
                  textAlign: 'left', cursor: 'pointer',
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-base)' }}>{r.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--color-base-70)', marginTop: 1 }}>
                    {r.admin1 ? `${r.admin1}, ` : ''}{r.country}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: 'var(--color-base-70)', fontFamily: 'var(--font-mono)' }}>
                  {r.latitude?.toFixed(1)}, {r.longitude?.toFixed(1)}
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
