# PitLinks by Norvak — official mark

Chepo approved the interlocking location pin: pink upper band, green lower
band, joined as one link. The vectors are manually drawn cubic Bézier paths,
not an automated raster trace. Keep the natural negative spaces open.

## Palette

| Color | Hex |
|---|---|
| Norvak pink | `#FF2F92` |
| Norvak green | `#2FFF6B` |
| Charcoal | `#101112` |
| Soft White | `#F5F5F0` |

- `logo.svg`: full-color symbol on transparent canvas. Prefer charcoal
  backing for the full-color mark, particularly at small sizes.
- `logo-mono-light.svg`: Soft White symbol for dark surfaces.
- `logo-mono-dark.svg`: charcoal symbol for light surfaces.
- `wordmark.svg` / `wordmark-light.svg`: charcoal / Soft White wordmark,
  made from Manrope Bold (PitLinks) and Regular (by Norvak) outlines so
  rendering does not require external fonts. Manrope is SIL OFL 1.1.
- `preview.svg`: a reference sheet on contrasting surfaces; not an app asset.
- The app uses the same vectors in the header, with the symbol on a charcoal
  tile and wordmark swapped by theme. `public/favicon.svg` and the 32px PNG
  use the same geometry. The padded 180/192/512px PNGs are opaque charcoal.
- Minimum recommended rendered symbol: 16px favicon, 28px UI; wordmark:
  96px wide in the header, 120px or greater for standalone print/digital use.
- Preserve proportions and clear space; never rotate, stretch, add effects,
  recolor, fill the holes, or put the monochrome mark on a matching background.
- No PWA manifest/service worker is introduced by this brand-only update;
  192/512px icons are ready for future use. The OG cover is lossless PNG; the JPEG is retained for existing share links.

Simple. Effective. Beautiful.
