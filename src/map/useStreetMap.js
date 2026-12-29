import { useEffect, useRef, useState } from 'react'
import { streetStyle } from './streetStyle'

// Leaflet owns gestures, focus and markers in both modes. MapLibre's world is
// 512 px at zoom zero, twice Leaflet's, and takes coordinates in lng/lat order.
function camera(map) {
  const { lat, lng } = map.getCenter()
  return { center: [lng, lat], zoom: map.getZoom() - 1 }
}

export function useStreetMap(map, container, darkMode) {
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const renderer = useRef(null)
  const theme = useRef(darkMode)
  useEffect(() => {
    theme.current = darkMode
    if (renderer.current) renderer.current.setStyle(streetStyle(darkMode))
  }, [darkMode])
  const retry = () => setAttempt((n) => n + 1)

  useEffect(() => {
    if (!map) return
    let cancelled = false
    let streets
    let timeout
    const move = () => streets.jumpTo(camera(map))
    const resize = () => {
      streets.resize()
      move()
    }
    const dispose = () => {
      cancelled = true
      clearTimeout(timeout)
      map.off('move', move).off('resize', resize)
      renderer.current = null
      streets?.remove()
      streets = null
    }
    const fallback = () => {
      if (cancelled) return
      setStatus('local')
      dispose()
    }
    const start = async () => {
      if (!navigator.onLine) return fallback()
      setStatus('loading')
      timeout = setTimeout(fallback, 20000)
      const { default: maplibre } = await import('maplibre-gl')
      if (cancelled) return
      const initialTheme = theme.current
      streets = new maplibre.Map({
        container: container.current,
        style: streetStyle(initialTheme),
        ...camera(map),
        interactive: false,
        attributionControl: false,
        trackResize: false,
        pixelRatio: Math.min(window.devicePixelRatio, 2),
        fadeDuration: 0,
        renderWorldCopies: false,
      })
      // Keep the embedded map visible until the first real streets render.
      streets.once('load', () => {
        if (cancelled) return
        clearTimeout(timeout)
        if (initialTheme !== theme.current) streets.setStyle(streetStyle(theme.current))
        renderer.current = streets
        setStatus('online')
      })
      streets.on('error', ({ error }) => {
        if (!cancelled) console.warn('Street map unavailable', error.message)
        queueMicrotask(fallback)
      })
      streets.on('webglcontextlost', fallback)
      map.on('move', move).on('resize', resize)
    }
    window.addEventListener('offline', fallback)
    window.addEventListener('online', retry)
    start().catch(fallback)
    return () => {
      window.removeEventListener('offline', fallback)
      window.removeEventListener('online', retry)
      dispose()
    }
  }, [map, container, attempt])
  return { status, retry }
}
