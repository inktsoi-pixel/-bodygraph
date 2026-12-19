// BODYGRAPH calculation core: zodiac longitude -> HD gate/line -> channels/centers.
// Ephemeris input is deliberately separated: this module does NOT invent planetary positions.
export const GATE_WHEEL = [
  41,19,13,49,30,55,37,63,22,36,25,17,21,51,42,3,
  27,24,2,23,8,20,16,35,45,12,15,52,39,53,62,56,
  31,33,7,4,29,59,40,64,47,6,46,18,48,57,32,50,
  28,44,1,43,14,34,9,5,26,11,10,58,38,54,61,60
];
export const GATE_START_DEG = 302; // 2° Aquarius, tropical zodiac
export const GATE_SIZE = 360 / 64;
export const LINE_SIZE = GATE_SIZE / 6;

export const CENTERS = {
  Head: [64,61,63],
  Ajna: [47,24,4,17,43,11],
  Throat: [62,23,56,35,12,45,33,8,31,20,16],
  G: [1,13,25,46,2,15,10,7],
  Heart: [21,40,26,51],
  Spleen: [48,57,44,50,32,28,18],
  SolarPlexus: [6,37,22,36,30,55,49],
  Sacral: [34,5,14,29,59,9,3,42,27],
  Root: [58,38,54,53,60,52,19,39,41]
};

export const CHANNELS = [
  [[1,8],["G","Throat"]], [[2,14],["G","Sacral"]], [[3,60],["Sacral","Root"]],
  [[4,63],["Ajna","Head"]], [[5,15],["Sacral","G"]], [[6,59],["SolarPlexus","Sacral"]],
  [[7,31],["G","Throat"]], [[9,52],["Sacral","Root"]], [[10,20],["G","Throat"]],
  [[10,34],["G","Sacral"]], [[10,57],["G","Spleen"]], [[11,56],["Ajna","Throat"]],
  [[12,22],["Throat","SolarPlexus"]], [[13,33],["G","Throat"]], [[16,48],["Throat","Spleen"]],
  [[17,62],["Ajna","Throat"]], [[18,58],["Spleen","Root"]], [[19,49],["Root","SolarPlexus"]],
  [[20,34],["Throat","Sacral"]], [[20,57],["Throat","Spleen"]], [[21,45],["Heart","Throat"]],
  [[23,43],["Throat","Ajna"]], [[24,61],["Ajna","Head"]], [[25,51],["G","Heart"]],
  [[26,44],["Heart","Spleen"]], [[27,50],["Sacral","Spleen"]], [[28,38],["Spleen","Root"]],
  [[29,46],["Sacral","G"]], [[30,41],["SolarPlexus","Root"]], [[32,54],["Spleen","Root"]],
  [[34,57],["Sacral","Spleen"]], [[35,36],["Throat","SolarPlexus"]], [[37,40],["SolarPlexus","Heart"]],
  [[39,55],["Root","SolarPlexus"]], [[42,53],["Sacral","Root"]], [[47,64],["Ajna","Head"]]
];

export const PLANETS = [
  "Sun","Earth","North Node","South Node","Moon","Mercury","Venus",
  "Mars","Jupiter","Saturn","Uranus","Neptune","Pluto"
];

export function gateAt(longitude) {
  if (!Number.isFinite(longitude)) throw new TypeError("Longitude must be a finite number");
  const offset = ((longitude - GATE_START_DEG) % 360 + 360) % 360;
  const index = Math.min(63, Math.floor(offset / GATE_SIZE));
  const within = offset - index * GATE_SIZE;
  return {
    gate: GATE_WHEEL[index],
    line: Math.min(6, Math.floor(within / LINE_SIZE) + 1),
    gateIndex: index,
    degreesIntoGate: within
  };
}

export function buildBodygraph(activations) {
  // activations: [{planet, longitude, chart:"personality"|"design"}]
  const gates = [...new Set(activations.map(a => gateAt(a.longitude).gate))];
  const channels = CHANNELS.filter(([pair]) => pair.every(g => gates.includes(g)));
  const definedCenters = [...new Set(channels.flatMap(([, centers]) => centers))];
  const undefinedCenters = Object.keys(CENTERS).filter(c => !definedCenters.includes(c));

  const adjacency = Object.fromEntries(definedCenters.map(c => [c, []]));
  channels.forEach(([, [a,b]]) => { adjacency[a].push(b); adjacency[b].push(a); });
  const components = [];
  const seen = new Set();
  for (const center of definedCenters) {
    if (seen.has(center)) continue;
    const stack = [center], component = [];
    while (stack.length) {
      const current = stack.pop();
      if (seen.has(current)) continue;
      seen.add(current); component.push(current);
      (adjacency[current] || []).forEach(n => { if (!seen.has(n)) stack.push(n); });
    }
    components.push(component);
  }
  const motorCenters = ["Sacral","Heart","SolarPlexus","Root"];
  const reachesThroat = (start) => {
    const stack=[start], visited=new Set();
    while(stack.length){
      const c=stack.pop(); if(c==="Throat") return true;
      if(visited.has(c)) continue; visited.add(c);
      (adjacency[c]||[]).forEach(n=>stack.push(n));
    }
    return false;
  };
  const motorToThroat = motorCenters.some(c => definedCenters.includes(c) && reachesThroat(c));
  let type = "Projector";
  if (!definedCenters.length) type = "Reflector";
  else if (definedCenters.includes("Sacral")) type = motorToThroat ? "Manifesting Generator" : "Generator";
  else if (motorToThroat) type = "Manifestor";

  let authority = "Mental / Environmental";
  if (definedCenters.includes("SolarPlexus")) authority = "Emotional";
  else if (definedCenters.includes("Sacral")) authority = "Sacral";
  else if (definedCenters.includes("Spleen")) authority = "Splenic";
  else if (definedCenters.includes("Heart")) authority = "Ego";
  else if (definedCenters.includes("G") && reachesThroat("G")) authority = "Self-Projected";
  else if (type === "Reflector") authority = "Lunar";

  const sunActivation = activations.find(a => a.planet === "Sun" && a.chart === "personality");
  const designSunActivation = activations.find(a => a.planet === "Sun" && a.chart === "design");
  const profile = sunActivation && designSunActivation
    ? `${sunActivation.line ?? gateAt(sunActivation.longitude).line}/${designSunActivation.line ?? gateAt(designSunActivation.longitude).line}` : null;

  return {
    activeGates: gates, channels: channels.map(([g,c]) => ({gates:g, centers:c})),
    definedCenters, undefinedCenters, components,
    definition: ["No Definition","Single Definition","Split Definition","Triple Split Definition","Quadruple Split Definition"][Math.min(4,components.length)],
    type, authority, profile
  };
}
