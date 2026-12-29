export type VehicleClass = 'compact' | 'suv' | 'truck'
type Range = { low: number; high: number }
export type Estimate = { parts: Range; labor: Range; total: Range }
// Illustrative arithmetic, not market rates. The listed service base is the only input price.
const partsShare: Record<string,number> = { diagnostics: 0, brakes: .48, oil: .55, ac: .4, battery: .7, tires: .55, engine: .4, electrical: .3 }
const vehicleFactor: Record<VehicleClass,number> = { compact: 1, suv: 1.15, truck: 1.3 }
export function estimatePrice(base: number, service: string, vehicle: VehicleClass): Estimate {
  const amount = base * vehicleFactor[vehicle]
  const parts = amount * (partsShare[service] ?? .4)
  const labor = amount - parts
  const range = (n: number) => ({low: Math.floor(n * .9), high: Math.ceil(n * 1.25)})
  const p = range(parts), l = range(labor)
  return {parts:p,labor:l,total:{low:p.low+l.low,high:p.high+l.high}}
}
