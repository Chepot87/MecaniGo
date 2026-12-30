// Local ZIP lookup. Data: U.S. Census Bureau Gazetteer 2024 (ZCTA internal
// points, public domain) supplemented by GeoNames postal codes (CC BY 4.0,
// https://www.geonames.org) for ZIPs without a ZCTA, e.g. 00604.
// Chunks by first digit live in public/data/zip/ and load on demand only.
const cache = new Map()

export async function lookupZip(zip) {
  if (!/^\d{5}$/.test(zip)) return null
  const digit = zip[0]
  if (!cache.has(digit)) {
    const url = `${import.meta.env.BASE_URL}data/zip/${digit}.json`
    cache.set(
      digit,
      fetch(url).then((res) => {
        if (!res.ok) throw new Error(`ZIP data ${res.status}`)
        return res.json()
      }),
    )
  }
  try {
    const chunk = await cache.get(digit)
    const point = chunk[zip]
    return Array.isArray(point) ? point : null
  } catch {
    cache.delete(digit)
    throw new Error('ZIP data unavailable')
  }
}
