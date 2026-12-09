# Locator and typography

## Cartography

The self-contained `dist/assets/locator.svg` uses Natural Earth 1:50 million land polygons and the Alaska polygon from its first-order administrative boundaries. Both GeoJSON files come from repository tag `v5.1.2`. The map uses an azimuthal equidistant projection centered on 65.5° N, 153° W, a circular clipping boundary 24° from the map center, and a geographic graticule. Distances measured outward from the projection center have a consistent scale. The projection was applied during artwork preparation with d3-geo 3.1.1. Rendered coastlines were simplified by a fraction of a pixel at native SVG size. The shipped site requires no mapping library, map tiles, or data service. [Land geometry](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_land.geojson) · [Administrative geometry](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_1_states_provinces.geojson) · [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/)

Hatching identifies Alaska. The dashed ellipse draws attention to the northern part of the state and serves as an editorial cue for a broad region. Its footprint is illustrative. The river bend shown elsewhere is an original landscape. For editorial publication, replace the regional label and map accessibility placeholders, verify final place terminology, and retain the distinction between a regional locator and a particular observation site. The U.S. Fish and Wildlife Service describes the progression from Arctic coastal tundra into the Brooks Range foothills. [Regional context](https://www.fws.gov/node/266565)

## Fonts

The files in `dist/assets/fonts/` are locally served Latin-subset WOFF2 fonts obtained from Google Fonts. The three font binaries were checked for valid WOFF2 signatures. Each family’s SIL Open Font License 1.1 and copyright notice is included next to its binaries. Revisit script coverage if final labels or community names use characters outside the Latin subset.

| Family and style | Local file | Official distribution |
| --- | --- | --- |
| Instrument Serif regular | `instrument-serif.woff2` | [WOFF2](https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zUTjg.woff2) · [License](https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt) |
| Instrument Serif italic | `instrument-serif-italic.woff2` | [WOFF2](https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjjH7M.woff2) · [License](https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt) |
| Source Sans 3 normal, variable weights 200–900 | `source-sans-3.woff2` | [WOFF2](https://fonts.gstatic.com/s/sourcesans3/v20/nwpStKy2OAdR1K-IwhWudF-R3w8aZQ.woff2) · [License](https://github.com/google/fonts/blob/main/ofl/sourcesans3/OFL.txt) |
