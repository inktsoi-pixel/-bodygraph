import { gateAt, PLANETS } from './bodygraph-core.js?v=0.3.19';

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

// Six colours per line, six tones per colour, five bases per tone.
// These fields use the already calculated location inside the gate; gate/line
// assignment and the planetary longitudes are left untouched.
function substructure(degreesIntoGate) {
  const fraction = Math.min(1 - Number.EPSILON, degreesIntoGate / (360 / 64));
  const position = Math.floor(fraction * 180);
  return {
    color: Math.floor(position / 30) + 1,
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
