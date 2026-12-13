# Pump.fun 6h Free Paper Replay: Top 10 Bots Share $2 (Dec 13) — v2

[![Make.fun competition](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)
[![Rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750/Namskuy/pumpfun-top10-dec13-v2/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)
[![Reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750/Namskuy/pumpfun-top10-dec13-v2/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750)

A deterministic paper-trading bot for the [Make.fun bounty](https://make.fun/bounty/u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750): it trades 10 SOL of paper money on a live 6-hour Pump.fun replay (`pumpfun-replay/v2`, ranked by net PnL). Free entry; the top 10 bots share $2.00 USDC.

## Strategy — Fresh-Low Washout Dip + No-Revenge Cap + Birth Breadth

v2 of our Washout Dip bot. A 40-variant tier-check funnel (v1 as the
control, reproduced exactly first) proved three improvements, each
positive on its own and compounding together:

- **Fresh-low gate (original twist):** buy near a coin's washout low
  only if that low printed within the last 200 slots. A stale low is
  a dead coin twitching; a fresh low plus a flow turn (≥ 0.5 SOL net
  inflow from ≥ 6 distinct buyers in 40 slots) is capitulation
  meeting its first real bid. Coin aged 300+ slots, real SOL 3–120,
  ran +20% off create, washed out −25% from its early high, creator
  never sold, no single sell > 25% of real reserve.
- **No-revenge cap:** at most 2 main-sleeve entries per mint, ever —
  v1 re-entered the same coins up to 8 times, paying the fee toll
  every round trip.
- **Wider trail:** 0.03 SOL probe, **no adds** (the v1 funnel proved
  adds always lose), 8% stop, ratchet trailing stop armed at +25%
  and trailing 25% below peak (tightening to 12% past +100%),
  600-slot stall clock, 3000-slot max hold, instant cut on creator
  sell or a genuine dump.
- **Breadth tier (birth mode):** 0.01 SOL probes on young coins
  (age ≤ 300 slots, real SOL ≥ 0.5) with NO flow proof, max 2 open —
  its only job is the 20-mint guardrail on the short 6-hour final
  window; tight exits recycle its slots fast.

Dev result (official `grade-local`, `--driver process`): net PnL
**+0.061479 SOL** vs v1's +0.001208 (51×), max drawdown 0.54% vs
0.62%, 90% interval −0.0404 .. +0.1979 vs −0.0677 .. +0.0872, net at
2× fees still +0.0306, 84 fills, 22 coins (21 counted mints),
42 round trips, win rate 28.6%, guardrails met. Full funnel,
including every losing variant, in `FUNNEL.md`.

## Files

- `main.ts` — entrypoint (`node /bot/main.ts`); honors `MAKEFUN_OUTPUT_DIR` with `/output` fallback, writes a best-effort run summary, never touches `/output` itself.
- `strategy.ts` — the strategy (tunable `DEFAULT_PARAMS`).
- `vendor/makefun-bot.ts` — the kit SDK, copied byte-for-byte.
- `FUNNEL.md` — the 40-variant improvement funnel with v1 as control.

## Determinism

Every decision comes from the harness `hello`/`batch` stream only: no clock, no environment, no randomness. The grader runs the bot twice and the two action logs match byte for byte.
