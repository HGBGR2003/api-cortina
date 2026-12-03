import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCurtainTarget, moveCurtain } from './curtainLogic.js';

test('automatic rules choose the correct end for light and dark', () => {
  assert.equal(getCurtainTarget('AUTO', 'STANDARD', 900, null), 100);
  assert.equal(getCurtainTarget('AUTO', 'STANDARD', 700, null), 0);
  assert.equal(getCurtainTarget('AUTO', 'INVERTED', 900, null), 0);
  assert.equal(getCurtainTarget('AUTO', 'INVERTED', 700, null), 100);
});

test('manual commands override both rules regardless of light', () => {
  for (const rule of ['STANDARD', 'INVERTED']) {
    for (const light of [100, 900]) {
      for (const target of [0, 100, null]) {
        assert.equal(getCurtainTarget('MANUAL', rule, light, target), target);
      }
    }
  }
  assert.equal(moveCurtain(42, null, 1, 8), 42);
});

test('the motor keeps up with the simulated day at each speed', () => {
  for (const speed of [1, 2, 4, 8]) {
    let position = 0;
    // Two simulated hours at constant daylight, in 50 ms real-time frames.
    const frames = Math.ceil(2 / (0.05 * 0.35 * speed));
    for (let i = 0; i < frames; i++) {
      position = moveCurtain(position, getCurtainTarget('AUTO', 'STANDARD', 900, null), 0.05, speed);
    }
    assert.equal(position, 100, `speed ${speed}x`);
    for (let i = 0; i < frames; i++) {
      position = moveCurtain(position, getCurtainTarget('AUTO', 'STANDARD', 100, null), 0.05, speed);
    }
    assert.equal(position, 0, `speed ${speed}x`);
  }
});
