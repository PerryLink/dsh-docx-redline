import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyDocxRoundtripIntegrity } from '../lib/v2-roundtrip-guard.js';

test('verifyDocxRoundtripIntegrity detects unexpected modified runs and verifies byte hashes', () => {
  const bytes = new Uint8Array([1, 2, 3]);
  const res = verifyDocxRoundtripIntegrity({
    originalBytes: bytes,
    roundtrippedBytes: bytes,
    expectedModifiedRuns: ['r1'],
    actualModifiedRuns: ['r1', 'r2'],
  });
  assert.equal(res.byteExact, true);
  assert.deepEqual(res.unexpectedRuns, ['r2']);
});
