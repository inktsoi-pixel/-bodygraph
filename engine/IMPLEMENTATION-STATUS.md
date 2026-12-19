# Implementation status — 0.3.4

- Astronomy adapter uses Astronomy Engine 2.1.19 via esm.sh.
- Moon geocentric ecliptic longitude is read from `EclipticGeoMoon(date).lon` (Spherical API).
- City lookup uses Nominatim; coordinate-to-IANA lookup uses the bundled tz-lookup browser script from jsDelivr.
- Historical local-time conversion uses `Intl.DateTimeFormat` and the browser's IANA timezone database.
- Mean lunar node is used, not true node.
- This is still an experimental Human Design implementation. It does not yet include independently validated full-variable calculations or certified reference-chart parity.
- Timezone polygon lookup is approximate near timezone borders; confirm the selected zone for border locations.
