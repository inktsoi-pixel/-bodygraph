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
  // Ask a coordinate-to-IANA service; never guess a UTC offset from today's offset.
  const tzResponse = await fetch(`https://timeapi.io/api/timezone/coordinate?latitude=${lat}&longitude=${lon}`);
  if (!tzResponse.ok) throw new Error('Не удалось определить исторический часовой пояс города.');
  const tzData = await tzResponse.json();
  const timeZone = tzData.timeZone || tzData.timezone;
  if (!timeZone || !timeZone.includes('/')) throw new Error('Сервис не вернул IANA-часовой пояс для этого места.');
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
