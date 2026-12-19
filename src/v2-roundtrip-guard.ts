import { createHash } from 'node:crypto';

/**
 * Verifies byte-exact roundtrip integrity and ensures no unrequested XML runs
 * were altered outside the declared target run IDs.
 */
export function verifyDocxRoundtripIntegrity(input: {
  originalBytes: Uint8Array;
  roundtrippedBytes: Uint8Array;
  expectedModifiedRuns: readonly string[];
  actualModifiedRuns: readonly string[];
}): { byteExact: boolean; unexpectedRuns: string[]; sha256After: string } {
  const h1 = createHash('sha256').update(input.originalBytes).digest('hex');
  const h2 = createHash('sha256').update(input.roundtrippedBytes).digest('hex');
  const expectedSet = new Set(input.expectedModifiedRuns);
  const unexpectedRuns = input.actualModifiedRuns.filter((r) => !expectedSet.has(r));
  return {
    byteExact: h1 === h2,
    unexpectedRuns,
    sha256After: h2,
  };
}
