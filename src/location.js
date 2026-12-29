// Reference points for the demo, not postal boundaries or precise addresses.
export const CENTER = [28.0222, -81.727]
export const zips = {
  33880: [28.008, -81.738],
  33881: [28.047, -81.72],
  33884: [27.9965, -81.6886],
}
export const inArea = ([lat, lng]) => lat >= 27.96 && lat <= 28.085 && lng >= -81.8 && lng <= -81.635
// Map coverage is national (50 states + PR); mechanic availability is not.
// Providers only appear within this radius of the searched point, except
// the demo ZIPs above, which keep their coverage-list behavior.
export const SERVICE_RADIUS_MI = 25
export const inMapCoverage = ([lat, lng]) => lat >= 17 && lat <= 72 && lng >= -172 && lng <= -52

export function miles([lat, lng], [toLat, toLng]) {
  const rad = Math.PI / 180
  const a =
    Math.sin(((toLat - lat) * rad) / 2) ** 2 +
    Math.cos(lat * rad) * Math.cos(toLat * rad) * Math.sin(((toLng - lng) * rad) / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(a))
}
