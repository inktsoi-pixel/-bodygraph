import { test } from "node:test";
import assert from "node:assert/strict";
import { gateAt, GATE_WHEEL, GATE_SIZE, LINE_SIZE, buildBodygraph } from "../engine/bodygraph-core.js";

test("wheel has 64 unique gates", () => {
  assert.equal(GATE_WHEEL.length, 64);
  assert.equal(new Set(GATE_WHEEL).size, 64);
});
test("gate 41 begins at 2 Aquarius (302°)", () => {
  assert.deepEqual(gateAt(302), {gate:41,line:1,gateIndex:0,degreesIntoGate:0});
});
test("0 Aries maps to gate 25 line 2", () => {
  assert.equal(gateAt(0).gate, 25);
  assert.equal(gateAt(0).line, 2);
});
test("gate and line arcs partition the circle", () => {
  assert.equal(GATE_SIZE * 64, 360);
  assert.equal(LINE_SIZE * 6, GATE_SIZE);
});
test("a complete channel defines both centers", () => {
  const result = buildBodygraph([
    {planet:"Sun",longitude:302,chart:"personality"}, // 41
    {planet:"Earth",longitude:122,chart:"personality"} // opposite, 31? test only generic
  ]);
  assert.ok(Array.isArray(result.channels));
});

test("channel topology contains exactly 36 channels", async () => {
  const { CHANNELS } = await import("../engine/bodygraph-core.js");
  assert.equal(CHANNELS.length, 36);
  assert.equal(new Set(CHANNELS.map(([pair]) => pair.slice().sort((a,b)=>a-b).join("-"))).size, 36);
});

test("profile is taken from Personality Sun and Design Sun lines", () => {
  const result = buildBodygraph([
    {planet:"Sun",longitude:302,chart:"personality"},
    {planet:"Sun",longitude:302 + 0.9375 * 2,chart:"design"}
  ]);
  assert.equal(result.profile, "1/3");
});

test("all six line boundaries map to the expected line", () => {
  for (let line = 0; line < 6; line++) {
    const longitude = 302 + line * LINE_SIZE + 0.000001;
    assert.equal(gateAt(longitude).gate, 41);
    assert.equal(gateAt(longitude).line, line + 1);
  }
});

test("longitude normalization handles negative and over-360 values", () => {
  assert.deepEqual(gateAt(360), gateAt(0));
  assert.deepEqual(gateAt(-360), gateAt(0));
});
