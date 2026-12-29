// OpenMapTiles schema. Keep street names and the lakes legible under the price pins.
const host = 'https://tiles.openfreemap.org'
const named = ['has', 'name']
const classes = (...names) => ['in', ['get', 'class'], ['literal', names]]
const width = (low, high) => ['interpolate', ['exponential', 1.45], ['zoom'], 10, low, 18, high]
const source = (layer) => ({ source: 'streets', 'source-layer': layer })
const fill = (layer, color, options) => ({
  id: layer,
  type: 'fill',
  ...source(layer),
  paint: { 'fill-color': color },
  ...options,
})
const road = (id, filter, color, size, minzoom) => ({
  id,
  type: 'line',
  ...source('transportation'),
  filter,
  minzoom,
  layout: { 'line-join': 'round', 'line-cap': 'round' },
  paint: { 'line-color': color, 'line-width': size },
})
const major = classes('motorway', 'trunk', 'primary', 'secondary', 'tertiary')
const minor = classes('minor', 'service', 'track')

export function streetStyle(dark) {
  const land = dark ? '#162437' : '#eef1f3'
  const ink = dark ? '#dfebf8' : '#344b65'
  const street = dark ? '#435a72' : '#ffffff'
  const water = dark ? '#0b3951' : '#b3def6'
  const label = (id, layer, filter, minzoom, size, color, layout = {}) => ({
    id,
    type: 'symbol',
    ...source(layer),
    filter: ['all', named, filter],
    minzoom,
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Noto Sans Regular'],
      'text-size': size,
      'text-padding': 5,
      ...layout,
    },
    paint: {
      'text-color': color,
      'text-halo-color': layer === 'water_name' ? water : land,
      'text-halo-width': 1.5,
    },
  })
  const roadLabel = {
    'symbol-placement': 'line',
    'symbol-spacing': 275,
    'text-field': ['step', ['zoom'], ['coalesce', ['get', 'ref'], ['get', 'name']], 12.5, ['get', 'name']],
  }
  return {
    version: 8,
    sources: { streets: { type: 'vector', url: host + '/planet' } },
    glyphs: host + '/fonts/{fontstack}/{range}.pbf',
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': land } },
      fill('landuse', dark ? '#193637' : '#d7ecda', {
        filter: classes('park', 'cemetery', 'recreation_ground', 'grass'),
      }),
      fill('landcover', dark ? '#1b383a' : '#d8ebdd', { filter: classes('wood', 'grass') }),
      fill('water', water),
      fill('building', dark ? '#2d4054' : '#d6dfe7', { minzoom: 14 }),
      road('local', minor, dark ? '#304258' : '#fff', width(0.8, 12), 11),
      road('border', major, dark ? '#23384e' : '#cbd5de', width(3, 25), 10),
      road('road', major, street, width(1.7, 22), 10),
      label('towns', 'place', classes('city', 'town', 'village'), 10, 14, ink),
      label('avenues', 'transportation_name', major, 10.8, 11.5, ink, roadLabel),
      label('lakes', 'water_name', ['==', ['geometry-type'], 'Point'], 11, 11, dark ? '#8dcced' : '#336d90', {
        'text-max-width': 6,
      }),
      label(
        'lake-lines',
        'water_name',
        ['==', ['geometry-type'], 'LineString'],
        11,
        11,
        dark ? '#8dcced' : '#336d90',
        { 'symbol-placement': 'line-center' },
      ),
      label('streets', 'transportation_name', minor, 13.5, 11, ink, roadLabel),
    ],
  }
}
