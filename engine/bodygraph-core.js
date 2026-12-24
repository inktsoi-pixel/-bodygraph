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

const QUARTERS = [
  { name:'Initiation', gates:[13,49,30,55,37,63,22,36,25,17,21,51,42,3,27,24] },
  { name:'Civilization', gates:[2,23,8,20,16,35,45,12,15,52,39,53,62,56,31,33] },
  { name:'Duality', gates:[7,4,29,59,40,64,47,6,46,18,48,57,32,50,28,44] },
  { name:'Mutation', gates:[1,43,14,34,9,5,26,11,10,58,38,54,61,60,41,19] }
];
const CROSS_NAMES = {
  right_angle: ['13:Sphinx','49:Explanation','30:Contagion','55:The Sleeping Phoenix','37:Planning','63:Consciousness','22:Rulership','36:Eden','25:The Vessel of Love','17:Service','21:Tension','51:Penetration','42:Maya','3:Laws','27:The Unexpected','24:The Four Ways','2:Sphinx','23:Explanation','8:Contagion','20:The Sleeping Phoenix','16:Planning','35:Consciousness','45:Rulership','12:Eden','15:The Vessel of Love','52:Service','39:Tension','53:Penetration','62:Maya','56:Laws','31:The Unexpected','33:The Four Ways','7:Sphinx','4:Explanation','29:Contagion','59:The Sleeping Phoenix','40:Planning','64:Consciousness','47:Rulership','6:Eden','46:The Vessel of Love','18:Service','48:Tension','57:Penetration','32:Maya','50:Laws','28:The Unexpected','44:The Four Ways','1:Sphinx','43:Explanation','14:Contagion','34:The Sleeping Phoenix','9:Planning','5:Consciousness','26:Rulership','11:Eden','10:The Vessel of Love','58:Service','38:Tension','54:Penetration','61:Maya','60:Laws','41:The Unexpected','19:The Four Ways'],
  left_angle: ['3:Wishes','13:Masks','17:Upheaval','21:Endeavour','22:Informing','24:Incarnation','25:Healing','27:Alignment','30:Industry','36:The Plane','37:Migration','42:Limitation','49:Revolution','51:Clarion','55:Spirit','63:Dominion','2:Defiance','8:Uncertainty','12:Education','15:Prevention','16:Identification','20:Duality','23:Dedication','31:The Alpha','33:Refinement','35:Separation','39:Individualism','45:Confrontation','52:Demands','53:Cycles','56:Distraction','62:Obscuration','4:Revolution 2','6:The Plane 2','7:Masks 2','18:Upheaval 2','28:Alignment 2','29:Industry 2','32:Limitation 2','40:Migration 2','44:Incarnation 2','46:Healing 2','47:Informing 2','48:Endeavour 2','50:Wishes 2','57:Clarion 2','59:Spirit 2','64:Dominion 2','1:Defiance 2','5:Separation 2','9:Identification 2','10:Prevention 2','11:Education 2','14:Uncertainty 2','19:Refinement 2','26:Confrontation 2','34:Duality 2','38:Individualism 2','41:The Alpha 2','43:Dedication 2','54:Cycles 2','58:Demands 2','60:Distraction 2','61:Obscuration 2'],
  juxtaposition: ['3:Mutation','13:Listening','17:Opinions','21:Control','22:Grace','24:Rationalisation','25:Innocence','27:Caring','30:Fates','36:Crisis','37:Bargains','42:Completion','49:Principles','51:Shock','55:Moods','63:Doubts','2:The Driver','8:Contribution','12:Articulation','15:Extremes','16:Experimentation','20:The Now','23:Assimilation','31:Influence','33:Retreat','35:Experience','39:Provocation','45:Possession','52:Stillness','53:Beginnings','56:Stimulation','62:Detail','4:Formulization','6:Conflict','7:Interaction','18:Correction','28:Risks','29:Commitment','32:Conservation','40:Denial','44:Alertness','46:Serendipity','47:Oppression','48:Depth','50:Values','57:Intuition','59:Strategy','64:Confusion','1:Self-Expression','5:Habits','9:Focus','10:Behaviour','11:Ideas','14:Empowering','19:Need','26:The Trickster','34:Power','38:Opposition','41:Fantasy','43:Insight','54:Ambition','58:Vitality','60:Limitation','61:Thinking']
};

function crossFor(activations, profile) {
  const personalitySun = activations.find(a => a.chart==='personality' && a.planet==='Sun');
  const personalityEarth = activations.find(a => a.chart==='personality' && a.planet==='Earth');
  const designSun = activations.find(a => a.chart==='design' && a.planet==='Sun');
  const designEarth = activations.find(a => a.chart==='design' && a.planet==='Earth');
  const angle = profile==='4/1' ? 'juxtaposition' : ['5/1','5/2','6/2','6/3'].includes(profile) ? 'left_angle' : 'right_angle';
  const quarter = QUARTERS.find(q => q.gates.includes(personalitySun?.gate))?.name ?? null;
  const name = personalitySun ? CROSS_NAMES[angle].find(item => item.startsWith(`${personalitySun.gate}:`))?.slice(String(personalitySun.gate).length+1) ?? null : null;
  return {
    name: name ? `${angle==='right_angle'?'Right Angle':angle==='left_angle'?'Left Angle':'Juxtaposition'} Cross of ${name}` : null,
    angle, quarter,
    gates: { personalitySun:personalitySun?.gate ?? null, personalityEarth:personalityEarth?.gate ?? null, designSun:designSun?.gate ?? null, designEarth:designEarth?.gate ?? null }
  };
}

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

  const activeChannels = channels.map(([g,c]) => ({ id: g.join('-'), gates:g, centers:c }));
  const definitionType = ['none','single','split','triple_split','quadruple_split'][Math.min(4,components.length)];
  const typeKey = ({'Generator':'generator','Manifesting Generator':'manifesting_generator','Projector':'projector','Manifestor':'manifestor','Reflector':'reflector'})[type];
  const authorityKey = ({'Emotional':'emotional','Sacral':'sacral','Splenic':'splenic','Ego':'ego','Self-Projected':'self_projected','Mental / Environmental':'mental','Lunar':'lunar'})[authority];
  return {
    activeGates: gates, activeChannels, channels: activeChannels,
    definedCenters, undefinedCenters, components,
    definition: ["No Definition","Single Definition","Split Definition","Triple Split Definition","Quadruple Split Definition"][Math.min(4,components.length)],
    definitionType, type: typeKey, authority: authorityKey, profile
    , incarnationCross: crossFor(activations, profile)
  };
}
