# FUNNEL — Pump.fun Top 10 (Dec 13) v2 improvement (tier-check 2026-12-14)

Campaign: `u-bryanphan-pump-fun-6h-free-paper-replay-top-c7a42750`
(Trading, pumpfun-replay/v2, ranked by net_pnl; capital 10 SOL; max 5
open positions; guardrails: round trip ≥ 0.01 SOL on ≥ 20 distinct
mints AND max drawdown ≤ 50%; top 10 paid; Force_Last). Deadline
21:20 WIB 16 Dec 2026; final is a fresh 6h replay at the deadline.

**Gate (strict, because Force_Last replaces a dev-positive entry):**
ship ONLY if a variant beats the v1 control reproduced in the same
framework CLEARLY — materially higher dev net PnL and/or a better
interval, with drawdown not worse. Noise-level gains = NO-SHIP.

**No Antigravity verdict:** quota exhausted (429 RESOURCE_EXHAUSTED,
resets ~14–15 Dec). No Antigravity strategy discussion or mock
judging was run for this improvement and none is claimed. Judged
against the brief + the v1 control + the v1 funnel's lessons
(58 variants: adds always hurt, smaller probe wins, dip > reclaim >
breakout, breadth is for the guardrail, birth-buying fails on late
fills). No Gemini/GLM/Dahl used. Bismillah at the start of the work.

## Control — v1 reproduced exactly

v1 C3 "Washout Dip + Birth Breadth" (submission 01a26f38, dev rank
1010/2095, prize_eligible) re-graded in this framework before any
variant: net **+0.001208 SOL**, DD 0.62%, 112 fills, 23 coins
(22 counted), 56 trips, win 28.6%, interval −0.0677 .. +0.0872,
exTop3 −0.0566, net@2x fees −0.0416, action log
0de9b7e51cf48b840cb876970e2041503687637f08b121e358b477f48e3d3746 —
byte-identical to the shipped v1. The framework is faithful.

## Stage 1 — 20 variants (16 parameter, 4 mechanism twists)

Official grade-local, --driver process, Node 22.21.1. Net/DD in
SOL/%; interval = 90% bootstrap; exTop3 = net without 3 best coins.

| Variant | Net | DD | Coins/counted | Trips | Win | Interval | exTop3 | Guard |
|---------|-----|----|---------------|-------|-----|----------|--------|-------|
| **v1 control** | **+0.001208** | 0.62 | 23/22 | 56 | 28.6% | −0.068..+0.087 | −0.057 | ok |
| twist-freshlow (low ≤200 slots old) | **+0.018692** | 0.46 | 22/21 | 47 | 27.7% | −0.048..+0.105 | −0.039 | ok |
| trail30 (arm/trail 30%) | +0.030317 | 0.79 | 23/22 | 55 | 27.3% | −0.072..+0.158 | −0.072 | ok |
| ride-short (stall 400/hold 2000) | +0.009955 | 0.53 | 23/22 | 56 | 28.6% | −0.057..+0.096 | −0.048 | ok |
| twist-norevenge (≤2 main entries/mint) | +0.003642 | 0.59 | 23/22 | 45 | 28.9% | −0.071..+0.093 | −0.058 | ok |
| twist-breadth-young (age ≤120) | +0.002595 | 0.62 | 23/22 | 54 | 29.6% | −0.066..+0.087 | −0.055 | ok |
| twist-breadthquality (real≥1, price<2x create) | +0.002388 | 0.62 | 16/16 | 34 | 38.2% | −0.067..+0.088 | −0.055 | FAIL |
| real60 (maxRealSol 60) | +0.001208 | 0.62 | 23/22 | 56 | 28.6% | = control | −0.057 | ok |
| runup40 (minRunUp 40%) | +0.001208 | 0.62 | 23/22 | 56 | 28.6% | = control | −0.057 | ok |
| breadth1 (breadthMax 1) | +0.001077 | 0.62 | 17/17 | 36 | 38.9% | −0.068..+0.086 | −0.057 | FAIL |
| probe02 (probe 0.02) | −0.001999 | 0.43 | 23/22 | 56 | 28.6% | −0.049..+0.055 | −0.041 | ok |
| ride-long (stall 900/hold 4500) | −0.006837 | 0.68 | 23/22 | 56 | 30.4% | −0.086..+0.082 | −0.066 | ok |
| stop10 | −0.008178 | 0.63 | 23/22 | 55 | 27.3% | −0.078..+0.076 | −0.064 | ok |
| flow-strict (0.75 SOL/8 buyers) | −0.019896 | 0.42 | 16/15 | 36 | 25.0% | −0.060..+0.018 | −0.040 | FAIL |
| breadth3-main2 | −0.021467 | 0.59 | 18/17 | 49 | 28.6% | −0.071..+0.028 | −0.051 | FAIL |
| age600 (minAge 600) | −0.021761 | 0.52 | 21/20 | 53 | 28.3% | −0.064..+0.021 | −0.045 | ok |
| probe04 | −0.022643 | 0.74 | 18/17 | 48 | 29.2% | −0.088..+0.044 | −0.062 | FAIL |
| trail15 (arm/trail 15%) | −0.027178 | 0.60 | 23/22 | 56 | 32.1% | −0.077..+0.019 | −0.052 | ok |
| stop06 | −0.028415 | 0.62 | 18/17 | 48 | 27.1% | −0.073..+0.009 | −0.046 | FAIL |
| wash35 (washout 35%) | −0.030990 | 0.59 | 23/22 | 54 | 27.8% | −0.077..+0.014 | −0.056 | ok |
| stop05 | −0.042687 | 0.69 | 18/17 | 50 | 24.0% | −0.086..−0.006 | −0.057 | FAIL |

Stage-1 lessons:
- **Fresh-low is the twist that works**: +0.0187 alone (15× control),
  DD better, interval better at both ends, exTop3 better. v1 was
  buying stale washouts; requiring capitulation within 200 slots
  removes the dead-coin entries (56→47 trips) and keeps the turns.
- **Wider trail keeps the tail**: trail30 +0.0303 but DD 0.79%
  (worse than control — fails the gate alone); trail15 destroys
  value (−0.027). The 20% trail was clipping runners.
- **No-revenge cap helps modestly alone** (+0.0036, 11 fewer trips).
- Tighter stop (5–6%), stricter flow, older min age, deeper washout,
  bigger probe: all worse, several break the guardrail. Breadth
  cuts (breadth1, breadth-quality) break the 20-mint guardrail —
  breadth is load-bearing, exactly as v1 concluded.

## Stage 2 — 12 combinations around the winners

| Variant | Net | DD | Coins/counted | Trips | Interval | exTop3 |
|---------|-----|----|---------------|-------|----------|--------|
| fresh+trail25 | +0.053869 | 0.59 | 22/21 | 47 | −0.045..+0.183 | −0.049 |
| fresh+trail30 | +0.051337 | 0.59 | 22/21 | 46 | −0.048..+0.181 | −0.051 |
| fresh+norevenge | +0.021786 | 0.41 | 22/21 | 42 | −0.047..+0.111 | −0.041 |
| fresh+rideshort | +0.020242 | 0.44 | 22/21 | 47 | −0.047..+0.107 | −0.038 |
| fresh100 / fresh150 / fresh300 | +0.018692 | 0.46 | 22/21 | 47 | = freshlow | −0.039 |
| fresh+rideshort+trail30 | +0.016001 | 0.47 | 22/21 | 46 | −0.057..+0.104 | −0.046 |
| fresh+probe02 | +0.010287 | 0.32 | 22/21 | 47 | −0.035..+0.068 | −0.030 |
| fresh+stop10 | +0.009150 | 0.47 | 22/21 | 46 | −0.060..+0.095 | −0.048 |
| trail25 (no fresh) | +0.035834 | 0.75 | 23/22 | 56 | −0.066..+0.162 | −0.067 |
| rideshort+trail30 (no fresh) | +0.002178 | 0.60 | 23/22 | 55 | −0.072..+0.090 | −0.059 |

- Fresh window 100–300 slots is **identical** — a plateau, not a
  knife-edge fit. 200 ships (plateau centre).
- Fresh + wider trail compounds (+0.054); fresh fixes trail25's DD
  problem (0.75% alone → 0.59% combined, better than control).

## Stage 3 — 8 refinements (plateau check + final combo)

| Variant | Net | DD | Trips | Interval | exTop3 |
|---------|-----|----|-------|----------|--------|
| **fresh+trail25+norevenge (SHIPS)** | **+0.061479** | **0.54** | 42 | **−0.040..+0.198** | −0.046 |
| fresh+arm20trail25 | +0.053869 | 0.59 | 47 | = fresh+trail25 | −0.049 |
| fresh+trail275 | +0.052249 | 0.59 | 46 | −0.047..+0.182 | −0.050 |
| fresh+trail25-tight18 | +0.043721 | 0.69 | 46 | −0.047..+0.156 | −0.049 |
| fresh+trail25+probe02 | +0.029495 | 0.40 | 47 | −0.036..+0.116 | −0.039 |
| fresh+trail225 | +0.029107 | 0.48 | 47 | −0.045..+0.117 | −0.040 |
| fresh+trail25+rideshort | +0.017857 | 0.41 | 47 | −0.055..+0.106 | −0.044 |
| fresh+arm25trail20 | +0.013277 | 0.46 | 47 | −0.054..+0.098 | −0.045 |

Trail 22.5/25/27.5/30% (with fresh) all land +0.029..+0.054 — the
improvement is a broad plateau. 25% ships as its centre; adding the
no-revenge cap (independently positive in stages 1–2) takes it to
+0.0615 with DD improving again to 0.54%.

## Shipped v2 — Fresh-Low + No-Revenge + Trail 25%

- Tuning (DEFAULT_PARAMS): dip entry as v1 (washout 25%, run-up 20%,
  age ≥300, real SOL 3–120, flow ≥0.5 SOL/≥6 buyers/40 slots, probe
  0.03, no adds, maxMain 3, stop 8%, stall 600, hold 3000, birth
  breadth 0.01/max 2) PLUS freshLowSlots 200, maxEntriesPerMint 2,
  trailArmPct/trailPct 0.25 (tight 12% past +100% unchanged).
- Grade-local on this exact repo code: net **+0.061479474 SOL**,
  DD 0.54%, 84 fills, 22 coins (21 counted mints), 42 trips, win
  28.6%, interval −0.0404 .. +0.1979, exTop3 −0.0462, fees 0.0213
  curve + 0.0090 tx, **net@2x fees +0.0306** (v1: −0.0416),
  guardrails met, L1 reproduced, action log
  8ef6bd67bf9d13538a642d27c5df70cba77032554dc92521894c812f731796c2.
- **Gate verdict: PASS, clearly.** 51× the control's net PnL,
  interval better at both ends, drawdown better (0.54% < 0.62%),
  exTop3 better, fee-robustness flipped positive. Each of the three
  mechanisms is independently positive and each parameter sits on a
  plateau — this is not one lucky coin or a knife-edge fit.
- **Original twist:** the fresh-low gate (capitulation recency) —
  no earlier pump.fun bot of ours conditioned entry on the age of
  the washout low. **Dimension beating yesterday's best: net PnL
  itself (+0.0615 vs +0.0012), with DD and interval also better.**

## Honest caveats

- Dev is one 24h window; the final is a fresh 6h draw. 22 dev coins
  project to ~5–6 in 6h if the coin rate scales linearly — the
  20-mint final guardrail remains the real risk (unchanged from v1;
  breadth tier is the mitigation, and cutting it broke dev
  guardrails, so it stays). v2 trades slightly fewer coins than v1
  (22 vs 23) for much better per-coin economics.
- Top-3 coins still carry most gains (exTop3 −0.046); the interval
  still straddles zero. The prize case remains the right tail plus
  surviving the guardrails — v2 simply holds a far better ticket:
  wider trail keeps more tail, fresh-low/no-revenge cut the bleed.
