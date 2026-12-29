# ZIP data sources (v0.5.0)

PitLinks ZIP search works offline from local files in `public/data/zip/`
(one JSON chunk per first digit, ~76–124 KB raw / ~24–39 KB gzip each,
loaded on demand). No paid API, no backend. ZIPs are strings end to end,
so leading zeros (Puerto Rico, Northeast) are preserved.

## Primary: U.S. Census Bureau Gazetteer 2024 — ZCTA
- File: `2024_Gaz_zcta_national.txt` from
  https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/
- 33,791 ZIP Code Tabulation Areas with internal point lat/lng.
- License: U.S. federal government work, public domain; commercial use OK.
- Caveat: a ZCTA is a Census statistical area, not a USPS ZIP. Some valid
  USPS ZIPs (PO-box / unique ZIPs) have no ZCTA. Verified: **00603 is
  present** (18.4574, -67.1249, Aguadilla); **00604 is absent**.

## Supplement: GeoNames postal codes
- Files: `US.zip` + `PR.zip` from https://download.geonames.org/export/zip/
- License: Creative Commons Attribution 4.0 — commercial use allowed with
  credit to GeoNames (footer link in the app). Data provided "as is";
  some coordinates are estimated from neighboring codes.
- Used only for the 7,891 ZIPs missing from Census, including **00604**
  (18.4274, -67.1541, Aguadilla — same estimate GeoNames gives 00603).

## Result
41,682 ZIPs covering the 50 states, DC, and Puerto Rico.
Regenerate with `node scripts/build-zip-data.mjs` (downloads both sources,
Census wins on overlap, coordinates rounded to 4 decimals ≈ 11 m).
