// Regenerates public/data/zip/{0-9}.json from official/free sources.
// Primary: U.S. Census Bureau Gazetteer 2024 ZCTA (public domain).
// Supplement: GeoNames US/PR postal codes (CC BY 4.0) for ZIPs without a
// ZCTA such as 00604. Census wins on overlap. See DATA_SOURCES.md.
// Usage: node scripts/build-zip-data.mjs   (needs unzip on PATH)
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const tmp = fs.mkdtempSync('/tmp/pitlinks-zip-')
const get = async (url, name) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} -> ${res.status}`)
  fs.writeFileSync(`${tmp}/${name}`, Buffer.from(await res.arrayBuffer()))
}
await get(
  'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_zcta_national.zip',
  'census.zip',
)
await get('https://download.geonames.org/export/zip/US.zip', 'US.zip')
await get('https://download.geonames.org/export/zip/PR.zip', 'PR.zip')
for (const z of ['census.zip', 'US.zip', 'PR.zip'])
  execFileSync('unzip', ['-o', '-q', `${tmp}/${z}`, '-d', tmp])

const round = (n) => Math.round(Number(n) * 10000) / 10000
const data = {}
for (const line of fs.readFileSync(`${tmp}/2024_Gaz_zcta_national.txt`, 'utf8').split('\n')) {
  const p = line.split('\t').map((x) => x.trim())
  if (/^\d{5}$/.test(p[0])) data[p[0]] = [round(p[5]), round(p[6])]
}
for (const file of ['US.txt', 'PR.txt']) {
  for (const line of fs.readFileSync(`${tmp}/${file}`, 'utf8').split('\n')) {
    const p = line.split('\t')
    if (/^\d{5}$/.test(p[1] || '') && !(p[1] in data) && p[9] && p[10])
      data[p[1]] = [round(p[9]), round(p[10])]
  }
}
fs.mkdirSync('public/data/zip', { recursive: true })
for (const digit of '0123456789') {
  const chunk = Object.fromEntries(
    Object.entries(data)
      .filter(([zip]) => zip[0] === digit)
      .sort(([a], [b]) => a.localeCompare(b)),
  )
  fs.writeFileSync(`public/data/zip/${digit}.json`, JSON.stringify(chunk))
}
console.log(`${Object.keys(data).length} ZIPs; 00603=${data['00603']} 00604=${data['00604']}`)
