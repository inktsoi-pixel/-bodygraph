// Astronomy Engine adapter. Uses the locally installed browser ESM module.
// Coordinates: geocentric ecliptic of date for planets; apparent Sun position;
// mean ascending lunar node (explicitly labelled, not a true-node solution).
import * as Astronomy from '../node_modules/astronomy-engine/esm/astronomy.js';

const BODY = Astronomy.Body;
const norm = x => ((x % 360) + 360) % 360;

export function solarLongitude(date) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) throw new TypeError('Invalid UTC date');
  const longitude = Astronomy.SunPosition(date).elon;
  if (!Number.isFinite(longitude)) throw new Error('Astronomy Engine returned an invalid solar longitude');
  return norm(longitude);
}

export function planetaryLongitudes(date) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) throw new TypeError('Invalid UTC date');
  const result = { Sun: solarLongitude(date) };
  for (const [name, body] of [
    ['Mercury', BODY.Mercury], ['Venus', BODY.Venus], ['Mars', BODY.Mars],
    ['Jupiter', BODY.Jupiter], ['Saturn', BODY.Saturn], ['Uranus', BODY.Uranus],
    ['Neptune', BODY.Neptune], ['Pluto', BODY.Pluto]
  ]) {
    result[name] = Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon;
  }
  // EclipticGeoMoon returns Spherical {lat, lon, dist}; its longitude is `lon`.
  result.Moon = Astronomy.EclipticGeoMoon(date).lon;

  for (const [name, longitude] of Object.entries(result)) {
    if (!Number.isFinite(longitude)) {
      throw new Error(`Astronomy Engine returned an invalid longitude for ${name}`);
    }
  }
  result['North Node'] = meanNorthNode(date);
  return result;
}

export function meanNorthNode(date) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  return norm(125.04452 - 1934.136261*T + 0.0020708*T*T + T*T*T/450000);
}
