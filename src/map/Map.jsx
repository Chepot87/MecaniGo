import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import L from 'leaflet'
import {
  Crosshair,
  Truck,
  Wrench,
  Minus,
  Plus,
  MapPin as PinIcon,
  Maximize2,
  Minimize2,
  RefreshCw,
  X,
  Check,
} from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import geography from './winter-haven.json'
import { CENTER, MAP_BOUNDS, inArea, inMapCoverage } from '../location.js'
import { useStreetMap } from './useStreetMap'

const localBounds = [
  [27.92, -81.84],
  [28.125, -81.595],
]
const onlineBounds = [
  [27.65, -82.12],
  [28.4, -81.33],
]
// Labels for the Census extract. Keep the smaller labels for close zooms.
const labels = [
  ['Winter Haven', 28.021, -81.731, 11, 'town'],
  ['Auburndale', 28.065, -81.789, 11, 'town'],
  ['Eagle Lake', 27.979, -81.756, 11, 'town'],
  ['Lake Alfred', 28.092, -81.727, 11, 'town'],
  ['Lake Eloise', 27.9835, -81.7032, 11],
  ['Lake Hamilton', 28.051, -81.653, 11],
  ['Lake Howard', 28.024, -81.744, 12.6],
  ['Lake Elbert', 28.026, -81.7095, 13.2],
  ['Lake Hartridge', 28.0556, -81.7422, 12.5],
  ['Lake Cannon', 28.0384, -81.7531, 13],
  ['Lake Shipp', 28.0029, -81.7422, 13],
  ['Lake Fannie', 28.0585, -81.6911, 12],
  ['Lake Lulu', 27.9961, -81.7212, 13.1],
  ['Lake Smart', 28.0584, -81.7113, 13],
  ['Lake Ariana', 28.079, -81.798, 12],
  ['Lake Rochelle', 28.0729, -81.7204, 12.5],
  ['Havendale Blvd', 28.0462, -81.758, 13.3, 'street'],
  ['Dundee Rd', 28.0225, -81.687, 13, 'street'],
  ['Cypress Gardens Blvd', 28.004, -81.71, 12.6, 'street'],
  ['US 17', 28.036, -81.733, 12, 'route'],
  ['US 27', 28.014, -81.639, 12, 'route'],
  ['Central Ave', 28.0222, -81.722, 14, 'street'],
  ['Recker Hwy', 28.0389, -81.7846, 13, 'street'],
]

function MapPin({ map, point, children, active, background = false }) {
  const [host] = useState(() => document.createElement('div'))
  const pin = useRef(null)
  const [lat, lng] = point
  useEffect(() => {
    const icon = L.divIcon({ html: host, className: 'map-anchor', iconSize: [0, 0] })
    const marker = L.marker([lat, lng], { icon, keyboard: false, interactive: false }).addTo(map)
    pin.current = marker
    L.DomEvent.disableClickPropagation(host)
    return () => {
      L.DomEvent.off(host)
      marker.remove()
    }
  }, [map, lat, lng, host])
  useEffect(() => {
    pin.current?.setZIndexOffset(background ? -2000 : active ? 1000 : 0)
  }, [active, background, lat, lng])
  return createPortal(children, host)
}

export default function WinterHavenMap({
  mechanics,
  activeId,
  onHover,
  onSelect,
  darkMode,
  lang,
  origin,
  onPick,
  urgent,
  searchRequest,
  serviceLabel,
}) {
  const element = useRef(null)
  const [map, setMap] = useState(null)
  const streetHost = useRef(null)
  const { status, retry } = useStreetMap(map, streetHost, darkMode)
  const online = status === 'online'
  const [expanded, setExpanded] = useState(false)
  const [picking, setPicking] = useState(false)
  const [valid, setValid] = useState(true)
  const [zoom, setZoom] = useState(12.4)
  const es = lang === 'es'
  const wide = !!origin && !inArea(origin)
  // Manual selection must be able to reach other regions even when the
  // current results are in Winter Haven. ZIP data and provider coverage are
  // independent of the online map's global extent.
  const browsingWide = wide || picking
  const focus = () => {
    if (!map) return
    if (wide && mechanics.length === 0) {
      map.setView(origin, 11, { animate: false })
      return
    }
    const points = mechanics.map((m) => m.point)
    if (origin) points.push(origin)
    if (points.length < 2) map.setView(points[0] || CENTER, 12.8, { animate: false })
    else
      map.fitBounds(points, {
        paddingTopLeft: [44, 74],
        paddingBottomRight: [map.getSize().y > 400 ? 46 : 86, 44],
        maxZoom: 13.1,
        animate: false,
      })
  }

  useEffect(() => {
    const instance = L.map(element.current, {
      zoomControl: false,
      zoomAnimation: false,
      markerZoomAnimation: false,
      attributionControl: false,
      zoomSnap: 0.1,
      zoomDelta: 1,
      maxBounds: localBounds,
      maxBoundsViscosity: 1,
      minZoom: 11.6,
      maxZoom: 15.5,
      preferCanvas: true,
      scrollWheelZoom: false,
    }).setView(CENTER, 12.4)
    instance.on('zoomend', () => setZoom(instance.getZoom()))
    setMap(instance)
    return () => {
      instance.remove()
    }
  }, [])

  useEffect(() => {
    if (!map || status !== 'local') return
    const group = L.layerGroup().addTo(map)
    const paint = (color, weight) => ({ color, weight, interactive: false, smoothFactor: 0.6 })
    L.polygon(geography.water, {
      ...paint(darkMode ? '#23485e' : '#a7d8f3', 1),
      fillColor: darkMode ? '#123752' : '#b6e0fa',
      fillOpacity: 1,
    }).addTo(group)
    L.polyline(geography.local, paint(darkMode ? '#2d4053' : '#fff', 1.6)).addTo(group)
    L.polyline(geography.main, paint(darkMode ? '#495e71' : '#cad2da', 4.6)).addTo(group)
    L.polyline(geography.main, paint(darkMode ? '#354c60' : '#fffdf7', 2.8)).addTo(group)
    return () => group.remove()
  }, [map, darkMode, status])

  useEffect(() => {
    if (!map) return
    const resize = () => {
      map.invalidateSize({ animate: false })
      // Only the local Census extract needs a minimum zoom tied to its crop.
      const size = map.getSize()
      const ratio = Math.max(size.x / 0.245, size.y / 0.225)
      const minLocalZoom = Math.ceil(Math.log2((ratio * 360) / 256) * 10) / 10
      map.setMinZoom(browsingWide ? 2 : online ? 10.5 : Math.max(11.6, minLocalZoom))
    }
    resize()
    map.setMaxZoom(online ? 19 : 15.5)
    map.setMaxBounds(browsingWide ? MAP_BOUNDS : online ? onlineBounds : localBounds)
    const observer = new ResizeObserver(resize)
    observer.observe(element.current)
    return () => observer.disconnect()
  }, [map, online, browsingWide])

  useEffect(() => {
    if (!map || !picking) return
    const check = () => {
      const { lat, lng } = map.getCenter()
      setValid(inMapCoverage([lat, lng]))
    }
    const moveToTap = ({ latlng }) => map.panTo(latlng, { animate: false })
    check()
    map.on('move', check).on('click', moveToTap)
    return () => {
      map.off('move', check).off('click', moveToTap)
    }
  }, [map, picking])

  function confirmPoint() {
    map.stop()
    const { lat, lng } = map.getCenter()
    if (!inMapCoverage([lat, lng])) return
    setPicking(false)
    onPick([lat, lng])
  }

  function cancelPoint() {
    setPicking(false)
    focus()
  }

  const signature = mechanics
    .map((m) => `${m.id}:${m.service}:${m.price}`)
    .sort()
    .join()
  useEffect(() => {
    if (!map) return
    setPicking(false)
    focus()
  }, [map, signature, origin, searchRequest])

  useEffect(() => {
    if (!map) return
    map.invalidateSize({ animate: false, pan: true })
    if (!picking) focus()
    if (expanded) {
      const header = document.querySelector('header')
      const top = element.current.getBoundingClientRect().top
      window.scrollBy(0, top - (header?.offsetHeight || 0) - 12)
    }
  }, [map, expanded])

  // A price pill should not completely cover a nearby GPS or manual reference.
  function pinOffset(point) {
    if (!origin) return
    const delta = map.project(point, zoom).subtract(map.project(origin, zoom))
    if (Math.abs(delta.x) > 46 || Math.abs(delta.y) > 29) return
    return delta.y > 0 ? 'below' : 'above'
  }

  const ExpandIcon = expanded ? Minimize2 : Maximize2
  return (
    <div
      className="geo-wrap"
      role="region"
      aria-label={wide ? (es ? 'Mapa de tu zona' : 'Map of your area') : es ? 'Mapa de Winter Haven' : 'Winter Haven map'}
      data-map={status}
      data-expanded={expanded}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        if (picking) cancelPoint()
        else setExpanded(false)
      }}
    >
      <div className="street-map" aria-hidden="true" ref={streetHost} />
      <div
        className="geo-map"
        ref={element}
        aria-label={
          es ? 'Mapa interactivo. Usa las flechas para moverte.' : 'Interactive map. Use arrow keys to pan.'
        }
      />
      {map && (
        <>
          {status === 'local' &&
            !wide &&
            labels.map(
              ([label, lat, lng, min, kind]) =>
                zoom >= min && (
                  <MapPin background key={label} map={map} point={[lat, lng]}>
                    <span aria-hidden className={'geo-label ' + (kind || 'lake')}>
                      {label}
                    </span>
                  </MapPin>
                ),
            )}
          {!picking && origin && (
            <MapPin background map={map} point={origin}>
              <span className="geo-origin" title={es ? 'Punto de referencia' : 'Reference point'} />
            </MapPin>
          )}
          {!picking &&
            mechanics.map((m) => {
              const compact = mechanics.length > 6
              const Icon = m.mode === 'shop' ? Wrench : Truck
              return (
                <MapPin key={m.id} map={map} point={m.point} active={activeId === m.id}>
                  <button
                    className="geo-pin"
                    data-active={activeId === m.id}
                    data-service={m.service}
                    data-compact={compact}
                    data-provider-id={m.id}
                    data-offset={pinOffset(m.point)}
                    onMouseEnter={() => onHover(m.id)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(m.id)}
                    onBlur={() => onHover(null)}
                    onClick={() => onSelect(m)}
                    aria-label={m.name + ' · $' + m.price + ' · ' + serviceLabel}
                    title={m.name + ' · ' + serviceLabel + ' · $' + m.price + ' · ' + (es ? 'Precio de demo' : 'Demo price')}
                  >
                    <Icon size={14} strokeWidth={2.4} /><span className={compact ? 'sr-only' : undefined}>${m.price}</span>
                    {(urgent || m.avail.today) && <i />}
                  </button>
                </MapPin>
              )
            })}
          <div className="geo-top">
            {!picking ? (
              <button
                className="geo-action"
                onClick={() => {
                  setPicking(true)
                  element.current.focus({ preventScroll: true })
                }}
              >
                <PinIcon size={15} />
                {es ? 'Marcar punto' : 'Drop a pin'}
              </button>
            ) : (
              <span className="geo-action">{es ? 'Toca o mueve el mapa' : 'Tap or drag the map'}</span>
            )}
            <div role="status">
              {status === 'local' && (
                <button
                  className="geo-action"
                  onClick={retry}
                  aria-label={es ? 'Mapa local. Reintentar conexión' : 'Local map. Retry connection'}
                >
                  <RefreshCw size={14} />
                  Local
                </button>
              )}
              {status === 'loading' && <span className="geo-action">{es ? 'Cargando…' : 'Loading…'}</span>}
            </div>
            <button
              className="geo-action geo-expand"
              aria-pressed={expanded}
              aria-label={
                expanded ? (es ? 'Reducir mapa' : 'Shrink map') : es ? 'Ampliar mapa' : 'Expand map'
              }
              onClick={() => setExpanded(!expanded)}
            >
              <ExpandIcon size={17} />
            </button>
          </div>
          {picking && (
            <>
              <PinIcon size={36} className="geo-target" aria-hidden />
              <div className="geo-confirm">
                <button className="geo-action" aria-label={es ? 'Cancelar' : 'Cancel'} onClick={cancelPoint}>
                  <X size={17} />
                </button>
                <button disabled={!valid} className="geo-action" onClick={confirmPoint}>
                  {valid && <Check size={17} />}
                  {valid ? (es ? 'Usar punto' : 'Use pin') : es ? 'Fuera de la zona' : 'Outside area'}
                </button>
              </div>
            </>
          )}
          <div className="geo-controls">
            {!picking && (
              <button aria-label={es ? 'Centrar resultados' : 'Fit results'} onClick={focus}>
                <Crosshair size={17} />
              </button>
            )}
            <button
              aria-label={es ? 'Acercar' : 'Zoom in'}
              onClick={() => map.zoomIn()}
              disabled={zoom >= (online ? 19 : 15.5)}
            >
              <Plus size={17} />
            </button>
            <button
              aria-label={es ? 'Alejar' : 'Zoom out'}
              onClick={() => map.zoomOut()}
              disabled={zoom <= map.getMinZoom()}
            >
              <Minus size={17} />
            </button>
          </div>
        </>
      )}
      <div className="geo-credit">
        {online ? (
          <>
            <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">
              OpenFreeMap
            </a>
            {' · '}
            <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">
              © OpenMapTiles
            </a>
            {' · '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OpenStreetMap
            </a>
          </>
        ) : (
          status === 'local' ? 'Leaflet · U.S. Census TIGER/Line 2024' : es ? 'Cargando mapa' : 'Loading map'
        )}
      </div>
      {status === 'local' && browsingWide && (
        <p role="status" className="absolute z-[799] left-3 right-14 bottom-6 rounded-lg bg-white/95 dark:bg-slate-900/95 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 shadow-sm pointer-events-none">
          {es
            ? 'El mapa de calles sin conexión solo incluye Winter Haven. Puedes elegir un punto, pero necesitas Internet para ver otras calles.'
            : 'The offline street map only includes Winter Haven. You can choose a point, but you need Internet to see other streets.'}
        </p>
      )}
    </div>
  )
}
