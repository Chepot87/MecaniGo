// Reference points for the demo, not postal boundaries or precise addresses.
export const CENTER = [28.0222, -81.727]
export const zips = {
  33880: [28.008, -81.738],
  33881: [28.047, -81.72],
  33884: [27.9965, -81.6886],
}
export const inArea = ([lat, lng]) => lat >= 27.96 && lat <= 28.085 && lng >= -81.8 && lng <= -81.635
// Map coverage and mechanic availability are independent. ZIP, GPS and
// manual points share these demo distance limits; the three local demo ZIPs
// retain the providers' declared coverage lists.
export const SERVICE_RADIUS_MI = 25
export const MOBILE_RADIUS_MI = 15
// Web Mercator supports latitudes up to approximately 85 degrees.
// Allow browsing beyond the ZIP dataset (including Alaska's western islands).
export const MAP_BOUNDS = [[-85, -180], [85, 180]]
export const inMapCoverage = ([lat, lng]) =>
  Number.isFinite(lat) && Number.isFinite(lng) && lat >= -85 && lat <= 85 && lng >= -180 && lng <= 180

export function matchesSearchArea(provider, zip, origin) {
  if (zips[zip]) return (provider.coverage || [provider.zip]).includes(zip)
  if (!origin) return !zip
  const radius = provider.mode === 'mobile' ? MOBILE_RADIUS_MI : SERVICE_RADIUS_MI
  return provider.dist <= radius
}

export function miles([lat, lng], [toLat, toLng]) {
  const rad = Math.PI / 180
  const a =
    Math.sin(((toLat - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(toLat * rad) * Math.sin(((toLng - lng) * rad) / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))))
}
