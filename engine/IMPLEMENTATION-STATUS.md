# Implementation status — 0.3.11

- Astronomy adapter uses Astronomy Engine 2.1.19 from the locally installed npm dependency.
- Moon geocentric ecliptic longitude is read from `EclipticGeoMoon(date).lon` (Spherical API).
- City lookup uses Nominatim; coordinate-to-IANA lookup uses the locally installed `@photostructure/tz-lookup` browser script.
- Historical local-time conversion uses `Intl.DateTimeFormat` and the browser's IANA timezone database.
- Mean lunar node is used, not true node.
- This is still an experimental Human Design implementation. It does not yet include independently validated full-variable calculations or certified reference-chart parity.
- Timezone polygon lookup is approximate near timezone borders; confirm the selected zone for border locations.
- The Design Moment search evaluates only solar longitude during the numeric solve; complete planetary positions are calculated at birth and at the solved moment.
