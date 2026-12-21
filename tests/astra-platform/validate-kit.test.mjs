import test from 'node:test';
import assert from 'node:assert/strict';
import { validateKit } from '../../scripts/astra-platform/validate-kit.mjs';

test('ASTRA engineering kit contains all referenced architecture and verification material', async () => {
  assert.deepEqual(await validateKit(), []);
});
