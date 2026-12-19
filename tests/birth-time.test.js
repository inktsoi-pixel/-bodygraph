import test from 'node:test';
import assert from 'node:assert/strict';
import { localBirthToUtc } from '../engine/birth-time.js';

test('Odesa winter local time converts using Europe/Kyiv historical zone', () => {
  const utc = localBirthToUtc('1998-02-18', '18:00', 'Europe/Kyiv');
  assert.equal(utc.toISOString(), '1998-02-18T16:00:00.000Z');
});

test('rejects invalid calendar date', () => {
  assert.throws(() => localBirthToUtc('1998-02-30', '18:00', 'Europe/Kyiv'));
});

test('rejects nonexistent local time during DST jump', () => {
  assert.throws(() => localBirthToUtc('2024-03-31', '03:30', 'Europe/Kyiv'), /неоднозначно или не существовало/);
});
