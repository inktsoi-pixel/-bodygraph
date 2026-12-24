import { planetaryLongitudes, solarLongitude } from './ephemeris-browser.js?v=0.3.25';
import { findDesignMoment } from './design-moment.js?v=0.3.25';
import { makeActivations, combineActivations } from './activations.js?v=0.3.25';
import { buildBodygraph } from './bodygraph-core.js?v=0.3.25';

export function resolveBirthPlace(candidate) {
  if (!candidate || typeof candidate !== 'object') throw new Error('Выбери город из подсказок геобазы.');
  const lat = Number(candidate.lat), lon = Number(candidate.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('Не удалось определить координаты города.');
  const name = String(candidate.label || '').trim();
  if (!name) throw new Error('У города нет названия из геобазы. Выбери подсказку ещё раз.');
  // Coordinates from the selected geocoder result determine the IANA timezone
  // using the local polygon database, avoiding a fragile second web request.
  const lookupTimeZone = globalThis.tzlookup;
  if (typeof lookupTimeZone !== 'function') throw new Error('Не загружена локальная база часовых поясов. Выполни npm install и обнови страницу.');
  const timeZone = lookupTimeZone(lat, lon);
  if (!timeZone || !timeZone.includes('/')) throw new Error('Не удалось определить IANA-часовой пояс для этого места.');
  return { name, lat, lon, timeZone };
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
