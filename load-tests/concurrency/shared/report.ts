import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

type ConcurrencyReport = {
  name: string;
  passed: boolean;
  concurrency: number;
  invariant: string;
  observed: unknown;
  expected: unknown;
  httpStatuses?: number[];
  notes?: string;
};

const RESULTS_DIR = path.join(__dirname, '../../results');

export function report(entry: ConcurrencyReport): void {
  const line = entry.passed ? 'PASS' : 'FAIL';
  console.log(`\n[${line}] ${entry.name}`);
  console.log(`  concurrency: ${entry.concurrency}`);
  console.log(`  invariant:   ${entry.invariant}`);
  console.log(`  expected:    ${JSON.stringify(entry.expected)}`);
  console.log(`  observed:    ${JSON.stringify(entry.observed)}`);
  if (entry.httpStatuses) {
    console.log(`  http statuses: ${JSON.stringify(entry.httpStatuses)}`);
  }
  if (entry.notes) {
    console.log(`  notes:       ${entry.notes}`);
  }

  mkdirSync(RESULTS_DIR, { recursive: true });
  const fileName = `${entry.name}.${Date.now()}.json`;
  writeFileSync(
    path.join(RESULTS_DIR, fileName),
    JSON.stringify({ ...entry, ranAt: new Date().toISOString() }, null, 2),
  );

  if (!entry.passed) {
    process.exitCode = 1;
  }
}
