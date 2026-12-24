import { planetaryLongitudes, solarLongitude } from './ephemeris-browser.js?v=0.3.20';
import { findDesignMoment } from './design-moment.js?v=0.3.20';
import { makeActivations, combineActivations } from './activations.js?v=0.3.20';
import { buildBodygraph } from './bodygraph-core.js?v=0.3.20';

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
  // Use the locally installed coordinate-to-IANA database. It avoids a second
  // network request; the polygon lookup remains approximate near timezone borders.
  const lookupTimeZone = globalThis.tzlookup;
  if (typeof lookupTimeZone !== 'function') throw new Error('Не загружена локальная база часовых поясов. Выполни npm install и обнови страницу.');
  const timeZone = lookupTimeZone(lat, lon);
  if (!timeZone || !timeZone.includes('/')) throw new Error('Не удалось определить IANA-часовой пояс для этого места.');
  return { name: match.display_name, lat, lon, timeZone };
}

export function localBirthToUtc(dateText, timeText, timeZone) {
  const [y,m,d] = dateText.split('-').map(Number);
  const [hh,mm] = timeText.split(':').map(Number);
  const desired = Date.UTC(y,m-1,d,hh,mm);
  const partsAt = instant => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).formatToParts(new Date(instant));
    return Object.fromEntries(parts.map(p => [p.type,p.value]));
  };
  let guess = desired;
  for (let i=0;i<4;i++) {
    const p = partsAt(guess);
    const represented = Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);
    guess += desired - represented;
  }
  const p = partsAt(guess);
  if (+p.year!==y || +p.month!==m || +p.day!==d || +p.hour!==hh || +p.minute!==mm) {
    throw new Error('Это местное время неоднозначно или не существовало из-за перевода часов. Нужна ручная проверка времени рождения.');
  }
  return new Date(guess);
}

export function calculateFromUtc(birthUtc) {
  const birthLongitudes = planetaryLongitudes(birthUtc);
  const design = findDesignMoment(birthUtc, solarLongitude);
  const designLongitudes = planetaryLongitudes(design.date);
  const personalityActivations = makeActivations(birthLongitudes, 'personality');
  const designActivations = makeActivations(designLongitudes, 'design');
  const activations = combineActivations(personalityActivations, designActivations);
  return {
    birthUtc, designUtc: design.date, designErrorDegrees: design.errorDegrees,
    personality: personalityActivations, design: designActivations,
    personalityActivations, designActivations, activations,
    chart: buildBodygraph(activations),
    method: 'Astronomy Engine 2.1.19; геоцентрические тропические долготы; средний Северный узел'
  };
}
