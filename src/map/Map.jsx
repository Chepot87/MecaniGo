import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import L from 'leaflet'
import { Crosshair, Truck, Wrench, Minus, Plus } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import geography from './winter-haven.json'
import { CENTER } from '../location.js'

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
  }, [active, background])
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
  urgent,
}) {
  const element = useRef(null)
  const [map, setMap] = useState(null)
  const [zoom, setZoom] = useState(12)
  const es = lang === 'es'
  const focus = () => {
    if (!map) return
    const points = mechanics.map((m) => m.point)
    if (origin) points.push(origin)
    if (points.length < 2) map.setView(points[0] || CENTER, 12.8, { animate: false })
    else
      map.fitBounds(points, {
        paddingTopLeft: [50, 65],
        paddingBottomRight: [57, 42],
        maxZoom: 13.1,
        animate: false,
      })
  }

  useEffect(() => {
    const instance = L.map(element.current, {
      zoomControl: false,
      attributionControl: false,
      zoomSnap: 0.1,
      zoomDelta: 0.5,
      maxBounds: [
        [27.92, -81.84],
        [28.125, -81.595],
      ],
      maxBoundsViscosity: 1,
      minZoom: 11.6,
      maxZoom: 15.5,
      preferCanvas: true,
      scrollWheelZoom: false,
    }).setView(CENTER, 12.4)
    instance.on('zoomend', () => setZoom(instance.getZoom()))
    const observer = new ResizeObserver(() => {
      instance.invalidateSize({ animate: false })
      const size = instance.getSize()
      const min = Math.max(
        11.6,
        Math.ceil(Math.log2((Math.max(size.x / 0.245, size.y / 0.225) * 360) / 256) * 10) / 10,
      )
      instance.setMinZoom(min)
    })
    observer.observe(element.current)
    setMap(instance)
    return () => {
      observer.disconnect()
      instance.remove()
    }
  }, [])

  useEffect(() => {
    if (!map) return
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
  }, [map, darkMode])

  const signature = mechanics.map((m) => m.id).join()
  useEffect(focus, [map, signature, origin])
  return (
    <div className="geo-wrap" role="region" aria-label={es ? 'Mapa de Winter Haven' : 'Winter Haven map'}>
      <div className="geo-map" ref={element} />
      {map && (
        <>
          {labels.map(
            ([label, lat, lng, min, kind]) =>
              zoom >= min && (
                <MapPin background key={label} map={map} point={[lat, lng]}>
                  <span aria-hidden className={'geo-label ' + (kind || 'lake')}>
                    {label}
                  </span>
                </MapPin>
              ),
          )}
          {origin && (
            <MapPin background map={map} point={origin}>
              <span className="geo-origin" title={es ? 'Punto de referencia' : 'Reference point'} />
            </MapPin>
          )}
          {mechanics.map((m) => {
            const Icon = m.mode === 'shop' ? Wrench : Truck
            return (
              <MapPin key={m.id} map={map} point={m.point} active={activeId === m.id}>
                <button
                  className="geo-pin"
                  data-active={activeId === m.id}
                  onMouseEnter={() => onHover(m.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(m.id)}
                  onBlur={() => onHover(null)}
                  onClick={() => onSelect(m)}
                  aria-label={m.name + ' · $' + m.price}
                >
                  <Icon size={14} strokeWidth={2.4} />${m.price}
                  {(urgent || m.avail.today) && <i />}
                </button>
              </MapPin>
            )
          })}
          <div className="geo-controls">
            <button aria-label={es ? 'Centrar resultados' : 'Fit results'} onClick={focus}>
              <Crosshair size={17} />
            </button>
            <button
              aria-label={es ? 'Acercar' : 'Zoom in'}
              onClick={() => map.zoomIn()}
              disabled={zoom >= 15.5}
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
      <div className="geo-key">
        <Truck size={14} />
        {es ? 'Móvil' : 'Mobile'}
        <Wrench size={14} />
        {es ? 'Taller' : 'Shop'}
      </div>
      <div className="geo-credit">Leaflet · U.S. Census TIGER/Line 2024</div>
    </div>
  )
}
