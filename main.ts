// Pump.fun 6h Free Paper Replay: Top 10 Bots Share $2 (Dec 13) — v2
// entrypoint. Strategy: Fresh-Low Washout Dip + No-Revenge Cap + Birth
// Breadth (see strategy.ts). The grader runs `node /bot/main.ts`
// twice; the two action logs must match byte for byte, so this file
// reads nothing but the harness stream: no clock, no environment
// (except the output directory below), no randomness.
//
// Output directory: the harness gives MAKEFUN_OUTPUT_DIR; fall back to
// /output. This bot writes one small run summary there at the end, and
// never changes /output itself (no chmod, no mkdir of the mount
// itself — that once crashed a grader run with EPERM after every
// output was already written, so the rule is absolute).

import { runBot, LAMPORTS_PER_SOL } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One strategy instance for the whole run: its tapes and rides carry
// across batches. Creating it per batch would wipe all memory of
// every coin the bot has seen.
const strategy = createStrategy(DEFAULT_PARAMS);

const result = await runBot({
  onBatch(state, batch) {
    return strategy.onBatch(state, batch);
  },
});

try {
  const account = result.state.account;
  const cash = Number(BigInt(account.cash_lamports)) / Number(LAMPORTS_PER_SOL);
  const summary = {
    batches: result.batches,
    done: result.done.reason,
    cashSol: cash,
    openPositions: account.positions.length,
    probeSol: DEFAULT_PARAMS.probeSol,
    freshLowSlots: DEFAULT_PARAMS.freshLowSlots,
    maxEntriesPerMint: DEFAULT_PARAMS.maxEntriesPerMint,
    trailPct: DEFAULT_PARAMS.trailPct,
  };
  writeFileSync(join(outputDir, 'summary.json'), `${JSON.stringify(summary)}\n`);
} catch {
  // The summary is best-effort only; a missing or read-only output
  // directory must never fail the run.
}
