import { gateAt, PLANETS } from './bodygraph-core.js?v=0.3.25';

export const BODY_ORDER = ['Sun','Earth','North Node','South Node','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];

export function makeActivations(longitudes, chart) {
  if (!['personality','design'].includes(chart)) throw new TypeError('chart must be personality or design');
  const required = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','North Node'];
  for (const body of required) {
    if (!Number.isFinite(longitudes[body])) throw new Error(`Missing geocentric tropical longitude: ${body}`);
  }
  const sun = longitudes.Sun;
  const north = longitudes['North Node'];
  const all = {
    ...longitudes,
    Earth: (sun + 180) % 360,
    'South Node': (north + 180) % 360
  };
  return BODY_ORDER.map(planet => ({
    planet, longitude: ((all[planet] % 360) + 360) % 360, chart,
    ...gateAt(all[planet]),
    ...substructure(gateAt(all[planet]).degreesIntoGate),
    fixing: null
  }));
}

// Every Line is divided into 6 Colors, each Color into 6 Tones, and each Tone
// into 5 Bases (6 × 6 × 5 = 180 substeps per Line; 1080 per Gate).
// The previous implementation used only 180 substeps for the whole Gate,
// which made Color/Tone/Base wrong even though Gate and Line looked plausible.
export function substructure(degreesIntoGate) {
  const fraction = Math.min(1 - Number.EPSILON, degreesIntoGate / (360 / 64));
  const position = Math.floor(fraction * 1080);
  return {
    color: Math.floor(position / 30) % 6 + 1,
    tone: Math.floor(position / 5) % 6 + 1,
    base: position % 5 + 1
  };
}

export function combineActivations(personality, design) {
  if (!Array.isArray(personality) || !Array.isArray(design)) throw new TypeError('Both activation arrays are required');
  if (personality.some(a => a.chart !== 'personality') || design.some(a => a.chart !== 'design')) {
    throw new Error('Activation chart labels do not match their arrays');
  }
  return [...personality, ...design];
}
