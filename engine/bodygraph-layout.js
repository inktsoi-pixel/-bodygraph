// Fixed canonical BodyGraph geometry. Coordinates are deliberately static:
// the chart is a map, not an auto-laid-out network.
export const CENTER_SHAPES = {
  Head: { points: '255,55 345,55 300,133', label: [300,91] },
  Ajna: { points: '300,165 345,243 255,243', label: [300,215] },
  Throat: { x: 250, y: 285, width: 100, height: 92, label: [300,333] },
  G: { points: '300,412 356,468 300,524 244,468', label: [300,468] },
  Heart: { points: '382,474 438,524 382,574', label: [398,525] },
  Spleen: { points: '160,480 215,525 215,580', label: [195,535] },
  SolarPlexus: { points: '430,588 490,630 430,672', label: [448,632] },
  Sacral: { x: 250, y: 590, width: 100, height: 94, label: [300,638] },
  Root: { x: 250, y: 760, width: 100, height: 94, label: [300,807] }
};

// Gate numbers sit at their fixed edge positions on the nine canonical forms.
export const GATE_POINTS = {
  64:[260,132],61:[300,136],63:[340,132],
  47:[260,165],24:[300,165],4:[340,165],17:[340,243],43:[260,243],11:[300,252],
  62:[260,285],23:[280,285],56:[300,285],35:[320,285],12:[340,305],45:[350,325],33:[350,347],8:[320,377],31:[300,377],20:[280,377],16:[250,337],
  1:[300,412],7:[260,450],13:[340,450],10:[244,468],25:[356,468],15:[260,490],46:[340,490],2:[300,524],
  21:[390,481],51:[382,515],26:[430,522],40:[390,567],
  48:[185,486],57:[210,505],44:[215,525],50:[210,552],32:[185,580],28:[160,570],18:[160,520],
  36:[430,588],22:[430,607],37:[430,626],6:[430,645],49:[430,672],55:[460,607],30:[460,653],
  5:[260,590],14:[280,590],29:[320,590],34:[350,612],59:[350,656],9:[320,684],3:[280,684],42:[250,656],27:[250,612],
  58:[260,760],38:[280,760],54:[320,760],53:[350,778],60:[350,798],52:[350,820],19:[330,854],39:[300,854],41:[270,854]
};

export function fixedChannelPath(gates) {
  // The 26–44 channel wraps below the G diamond. A direct chord would
  // incorrectly draw it through the center instead of around its outline.
  if (gates[0] === 26 && gates[1] === 44) return 'M 430 522 L 430 548 L 215 548 L 215 525';
  const [a,b] = gates.map(gate => GATE_POINTS[gate]);
  const [x1,y1] = a, [x2,y2] = b;
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}
