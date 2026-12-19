import { localBirthToUtc } from './birth-time.js';
export { localBirthToUtc } from './birth-time.js';
import { planetaryLongitudes } from './ephemeris-browser.js?v=0.3.5';
import { findDesignMoment } from './design-moment.js';
import { makeActivations, combineActivations } from './activations.js';
import { buildBodygraph } from './bodygraph-core.js';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

export async function resolveBirthPlace(query) {
  const url = new URL(NOMINATIM);
  url.search = new URLSearchParams({ q: query, format: 'jsonv2', limit: '5', addressdetails: '1' });
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Сервис поиска города временно недоступен.');
  const matches = await response.json();
  if (!matches.length) throw new Error('Город не найден. Уточни название и страну.');
  const match = matches.find(x => /одесса|odesa|odessa/i.test(x.display_name)) || matches[0];
  const lat = Number(match.lat), lon = Number(match.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('Не удалось определить координаты города.');
  // Resolve the IANA zone locally from coordinates. No timeapi.io request,
  // so there is no coordinate-API CORS/502 dependency. Historical offsets
  // are then calculated by the browser's IANA timezone database via Intl.
  const lookup = globalThis.tzlookup;
  if (typeof lookup !== 'function') {
    throw new Error('Не загрузилась база часовых поясов. Обнови страницу или повтори позже.');
  }
  const timeZone = lookup(lat, lon);
  if (!timeZone || typeof timeZone !== 'string') throw new Error('Не удалось определить IANA-часовой пояс места рождения.');
  return { name: match.display_name, lat, lon, timeZone };
}


export function calculateFromUtc(birthUtc) {
  const birthLongitudes = planetaryLongitudes(birthUtc);
  const design = findDesignMoment(birthUtc, date => planetaryLongitudes(date).Sun);
  const designLongitudes = planetaryLongitudes(design.date);
  const personalityActivations = makeActivations(birthLongitudes, 'personality');
  const designActivations = makeActivations(designLongitudes, 'design');
  const activations = combineActivations(personalityActivations, designActivations);
  return {
    birthUtc, designUtc: design.date, designErrorDegrees: design.errorDegrees,
    personalityActivations, designActivations, activations,
    chart: buildBodygraph(activations),
    method: 'Astronomy Engine 2.1.19; геоцентрические тропические долготы; средний Северный узел'
  };
}
