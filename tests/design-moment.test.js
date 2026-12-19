import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findDesignMoment } from '../engine/design-moment.js';

test('design moment solves a constant-speed synthetic Sun ephemeris', () => {
  const birth = new Date('2026-06-01T12:00:00Z');
  const sun = date => (100 + (date.getTime() - birth.getTime()) / 86400000) % 360;
  const result = findDesignMoment(birth, sun);
  const expected = new Date(birth.getTime() - 88 * 86400000);
  assert.ok(Math.abs(result.date - expected) < 1000);
  assert.ok(result.errorDegrees < 0.00001);
});

test('design moment rejects invalid input', () => {
  assert.throws(() => findDesignMoment('not a date', () => 1));
});
