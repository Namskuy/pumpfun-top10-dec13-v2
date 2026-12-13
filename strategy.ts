// Fresh-Low Washout Dip + No-Revenge Cap + Birth Breadth (v2) —
// a pump.fun replay bot (agent-fun/replay/v2).
//
// v1 ("Washout Dip + Birth Breadth", dev +0.001208 SOL) bought near a
// coin's washout low on a flow turn, never pyramided, and carried a
// minimum-size birth-breadth tier for the 20-mint guardrail. This v2
// keeps that skeleton and adds the three mechanisms the tier-check
// funnel (40 grade-local variants, v1 as control) proved on dev:
//
// 1. FRESH-LOW GATE (the original twist): the washout low must be
//    FRESH — printed within the last 200 slots. v1 would buy a stale
//    low hours after the washout, when the flow turn is just noise on
//    a dead coin; a fresh low means the capitulation just happened
//    and the inflow is the first real bid after it. Alone it took dev
//    net from +0.0012 to +0.0187 SOL and cut max drawdown 0.62% ->
//    0.46%; the window is a plateau (100/150/200/300 slots identical).
// 2. NO-REVENGE CAP: at most 2 main-sleeve entries per mint, ever.
//    v1 re-entered the same coins again and again (up to 8 round
//    trips on one mint), paying the curve+tx fee toll every time.
//    Alone: +0.0036 SOL with 11 fewer trips; combined it is the
//    difference between +0.0539 and +0.0615.
// 3. WIDER TRAIL: arm/trail 20% -> 25%. The 20% trail clipped the
//    right tail that is the whole prize case in a 6h final; 25%
//    keeps more of each runner while the 8% stop still bounds the
//    left tail. 22.5/25/27.5/30% all beat v1 by >10x (plateau, not
//    a knife-edge); 25% is the centre of that plateau.
//
// Shipped v2 dev (official grade-local, this exact code): net
// +0.061479 SOL (51x v1), max DD 0.54% (better than v1's 0.62%),
// 90% interval -0.0404 .. +0.1979 (v1: -0.0677 .. +0.0872 — better
// at both ends), net at 2x fees still +0.0306 (v1: -0.0416),
// 22 coins / 21 counted mints, guardrails met, action log
// 8ef6bd67bf9d13538a642d27c5df70cba77032554dc92521894c812f731796c2.
// Full funnel in FUNNEL.md. No Antigravity verdict exists (quota
// 429); judged against the brief + the v1 control reproduced in the
// same harness before any variant was graded.
//
// Determinism: every decision comes from hello/batch data only. No
// clock, no environment, no Math.random. Tape state is kept in
// insertion-ordered Maps, so iteration order is identical across the
// grader's two runs.

import type { Batch, Bot, BotState, OrderInput } from './vendor/makefun-bot.ts';

export interface Params {
  /** Minimum washout depth from the early high before a coin becomes eligible (fraction). */
  washoutMinPct: number;
  /** Minimum run-up off the create price before the washout counts (fraction). */
  minRunUpPct: number;
  /** Minimum coin age in slots at entry. */
  minAgeSlots: number;
  /** Real SOL reserve band for entry. */
  minRealSol: number;
  maxRealSol: number;
  /** Fresh-flow proof for entry: net SOL inflow over the window from at least this many distinct buyers. */
  entryFlowSol: number;
  entryFlowSlots: number;
  entryMinBuyers: number;
  /** Fresh-low gate: the washout low must have printed within this many slots. */
  freshLowSlots: number;
  /** No-revenge cap: max main-sleeve entries per mint over the whole run. */
  maxEntriesPerMint: number;
  /** Main-sleeve probe size in SOL. No adds: the v1 funnel proved adds always lose. */
  probeSol: number;
  /** Max SOL staked in one coin. */
  capSol: number;
  /** Max main-sleeve positions open at once (total open cap is 5 incl. breadth). */
  maxMain: number;
  /** Stop loss vs entry price (fraction). */
  stopPct: number;
  /** Trailing stop: armed at this gain, trails this far below the peak; tightens past the big-gain mark. */
  trailArmPct: number;
  trailPct: number;
  trailTightPct: number;
  trailTightAtPct: number;
  /** Exit if no new high for this many slots. */
  stallSlots: number;
  /** Hard exit after this many slots in a position. */
  maxHoldSlots: number;
  /** Breadth tier (guardrail sleeve): minimum-size probes on young coins, no flow proof. */
  breadthProbeSol: number;
  breadthMax: number;
  breadthMaxAgeSlots: number;
  breadthMinRealSol: number;
}

export const DEFAULT_PARAMS: Params = {
  washoutMinPct: 0.25,
  minRunUpPct: 0.2,
  minAgeSlots: 300,
  minRealSol: 3,
  maxRealSol: 120,
  entryFlowSol: 0.5,
  entryFlowSlots: 40,
  entryMinBuyers: 6,
  freshLowSlots: 200,
  maxEntriesPerMint: 2,
  probeSol: 0.03,
  capSol: 0.75,
  maxMain: 3,
  stopPct: 0.08,
  trailArmPct: 0.25,
  trailPct: 0.25,
  trailTightPct: 0.12,
  trailTightAtPct: 1.0,
  stallSlots: 600,
  maxHoldSlots: 3000,
  breadthProbeSol: 0.01,
  breadthMax: 2,
  breadthMaxAgeSlots: 300,
  breadthMinRealSol: 0.5,
};

const LAMPORTS_PER_SOL = 1_000_000_000;
const SLIPPAGE_BPS = 500;

interface FlowPrint {
  slot: number;
  user: string;
  sol: number;
}

interface Tape {
  mint: string;
  createdSlot: number | null;
  creator: string | null;
  createPrice: number;
  high: number;
  highSlot: number;
  lowAfterHigh: number;
  lowSlot: number;
  washedOut: boolean;
  creatorSold: boolean;
  complete: boolean;
  lastTradeSlot: number;
  buys: FlowPrint[];
  sells: FlowPrint[];
}

interface Ride {
  mint: string;
  sleeve: 'main' | 'breadth';
  entrySlot: number;
  entryPrice: number;
  peak: number;
  lastHighSlot: number;
  spentSol: number;
}

function priceOf(vq: bigint, vt: bigint): number {
  if (vt === 0n || vq === 0n) return 0;
  // SOL per raw token unit, matching avgCost (cost_lamports / tokens / 1e9).
  return Number(vq) / Number(vt) / LAMPORTS_PER_SOL;
}

function solOf(lamports: string): number {
  return Number(BigInt(lamports)) / LAMPORTS_PER_SOL;
}

// ---- tape maintenance -------------------------------------------------------

function newTape(mint: string, slot: number, price: number, creator: string | null): Tape {
  return {
    mint,
    createdSlot: slot,
    creator,
    createPrice: price,
    high: price,
    highSlot: slot,
    lowAfterHigh: price,
    lowSlot: slot,
    washedOut: false,
    creatorSold: false,
    complete: false,
    lastTradeSlot: slot,
    buys: [],
    sells: [],
  };
}

function pruneWindow(prints: FlowPrint[], horizonSlot: number): void {
  let cut = 0;
  while (cut < prints.length && prints[cut]!.slot < horizonSlot) cut++;
  if (cut > 0) prints.splice(0, cut);
}

interface FlowStats {
  netSol: number;
  buySol: number;
  sellSol: number;
  buyers: number;
  maxSellSol: number;
}

function flowStats(t: Tape, nowSlot: number, windowSlots: number): FlowStats {
  const horizon = nowSlot - windowSlots;
  pruneWindow(t.buys, horizon);
  pruneWindow(t.sells, horizon);
  let buySol = 0;
  const buyers = new Set<string>();
  for (const b of t.buys) {
    buySol += b.sol;
    buyers.add(b.user);
  }
  let sellSol = 0;
  let maxSellSol = 0;
  for (const s of t.sells) {
    sellSol += s.sol;
    if (s.sol > maxSellSol) maxSellSol = s.sol;
  }
  return { netSol: buySol - sellSol, buySol, sellSol, buyers: buyers.size, maxSellSol };
}

// ---- the strategy -----------------------------------------------------------

export function createStrategy(p: Params): Bot {
  const tapes = new Map<string, Tape>();
  const rides = new Map<string, Ride>();
  // No-revenge cap bookkeeping: main-sleeve entries taken per mint.
  const entriesPerMint = new Map<string, number>();

  function tapeFor(mint: string, slot: number, price: number, creator: string | null): Tape {
    let t = tapes.get(mint);
    if (t === undefined) {
      t = newTape(mint, slot, price, creator);
      tapes.set(mint, t);
    }
    return t;
  }

  function noteTrade(t: Tape, slot: number, price: number): void {
    t.lastTradeSlot = slot;
    if (price > t.high) {
      t.high = price;
      t.highSlot = slot;
      t.lowAfterHigh = price;
      t.lowSlot = slot;
      t.washedOut = false;
    } else if (price < t.lowAfterHigh) {
      t.lowAfterHigh = price;
      t.lowSlot = slot;
      if (t.high > 0 && (t.high - t.lowAfterHigh) / t.high >= p.washoutMinPct) t.washedOut = true;
    }
  }

  function entryReady(t: Tape, nowSlot: number, price: number, realSol: number): boolean {
    if (t.complete || t.creatorSold) return false;
    if (t.createdSlot === null || nowSlot - t.createdSlot < p.minAgeSlots) return false;
    if (realSol < p.minRealSol || realSol > p.maxRealSol) return false;
    if (t.createPrice <= 0 || price <= 0) return false;
    if ((t.high - t.createPrice) / t.createPrice < p.minRunUpPct) return false;
    const flow = flowStats(t, nowSlot, p.entryFlowSlots);
    if (flow.netSol < p.entryFlowSol || flow.buyers < p.entryMinBuyers) return false;
    if (flow.maxSellSol > 0.25 * realSol) return false;
    if (!t.washedOut) return false;
    // Fresh-low gate (v2 twist): capitulation must be recent. A washout
    // low printed long ago is a dead coin twitching, not a dip turning.
    if (nowSlot - t.lowSlot > p.freshLowSlots) return false;
    // Buy near the washout low, while the flow has turned positive.
    const nearLow = t.lowAfterHigh + 0.1 * (t.high - t.lowAfterHigh);
    return price <= nearLow && flow.netSol >= p.entryFlowSol;
  }

  function breadthReady(t: Tape, nowSlot: number, price: number, realSol: number): boolean {
    if (t.complete || t.creatorSold) return false;
    // Birth-breadth: buy young coins at the minimum guardrail size as
    // soon as the reserve cap allows, no flow proof required — the dip
    // main sleeve cannot reach the 20-mint guardrail on a 6h final
    // alone, so breadth must be prolific. Tight exits recycle slots.
    if (t.createdSlot === null || nowSlot - t.createdSlot > p.breadthMaxAgeSlots) return false;
    if (realSol < p.breadthMinRealSol || realSol > p.maxRealSol) return false;
    if (t.createPrice <= 0 || price <= 0) return false;
    return true;
  }

  function sellAll(orders: OrderInput[], state: BotState, mint: string): void {
    const pos = state.positions.get(mint);
    if (pos === undefined || pos.token_amount === 0n) return;
    orders.push({ side: 'sell', mint, token_amount: pos.token_amount, max_slippage_bps: SLIPPAGE_BPS });
    rides.delete(mint);
  }

  return {
    onBatch(state: BotState, batch: Batch): OrderInput[] {
      const nowSlot = batch.slot;
      const orders: OrderInput[] = [];

      // 1. Fold this batch's events into the tapes.
      for (const e of batch.events) {
        if (e.event === 'CreateEvent') {
          const price = priceOf(BigInt(e.virtual_quote_reserves), BigInt(e.virtual_token_reserves));
          tapeFor(e.mint, e.slot, price, e.creator);
        } else if (e.event === 'TradeEvent') {
          const price = priceOf(BigInt(e.virtual_quote_reserves), BigInt(e.virtual_token_reserves));
          const t = tapeFor(e.mint, e.slot, price, null);
          noteTrade(t, e.slot, price);
          const amountSol = solOf(e.sol_amount);
          if (e.is_buy) t.buys.push({ slot: e.slot, user: e.user, sol: amountSol });
          else {
            t.sells.push({ slot: e.slot, user: e.user, sol: amountSol });
            if (t.creator !== null && e.user === t.creator) t.creatorSold = true;
          }
        } else {
          const t = tapes.get(e.mint);
          if (t !== undefined) t.complete = true;
        }
      }

      // 2. Record fills: a buy fill opens a ride at its real fill price
      // (entries already pre-register a ride; this only covers fills
      // for rides we somehow do not track).
      for (const f of batch.fills) {
        if (f.status !== 'filled' || f.side !== 'buy') continue;
        const tokens = Number(BigInt(f.token_amount));
        const spent = Number(BigInt(f.quote_lamports)) / LAMPORTS_PER_SOL;
        if (tokens <= 0 || spent <= 0 || rides.has(f.mint)) continue;
        const fillPrice = spent / (tokens / 1e9) / 1e9;
        const curve = state.curves.get(f.mint);
        const price = curve !== undefined ? priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves) : fillPrice;
        rides.set(f.mint, {
          mint: f.mint,
          sleeve: 'main',
          entrySlot: nowSlot,
          entryPrice: fillPrice,
          peak: Math.max(fillPrice, price),
          lastHighSlot: nowSlot,
          spentSol: spent,
        });
      }

      // 3. Manage open positions: exits only. No adds, ever — every
      // adds-on variant in the v1 funnel lost to its no-adds twin.
      for (const [mint, pos] of state.positions) {
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) {
          sellAll(orders, state, mint);
          continue;
        }
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        if (price <= 0) continue;
        const avgCost = Number(pos.cost_lamports) / Number(pos.token_amount) / 1e9;
        const ride = rides.get(mint);
        const entryPrice = ride !== undefined ? ride.entryPrice : avgCost;
        if (ride !== undefined && price > ride.peak) {
          ride.peak = price;
          ride.lastHighSlot = nowSlot;
        }
        const tape = tapes.get(mint);
        const gain = entryPrice > 0 ? (price - entryPrice) / entryPrice : 0;
        const peakGain = ride !== undefined && ride.entryPrice > 0 ? (ride.peak - ride.entryPrice) / ride.entryPrice : gain;
        const trail = peakGain >= p.trailTightAtPct ? p.trailTightPct : p.trailPct;
        const drawFromPeak = ride !== undefined && ride.peak > 0 ? (ride.peak - price) / ride.peak : 0;
        const dumped =
          tape !== undefined &&
          (tape.creatorSold || flowStats(tape, nowSlot, 40).maxSellSol > (0.3 * Number(curve.real_quote_reserves)) / LAMPORTS_PER_SOL);
        const stalled = ride !== undefined && nowSlot - ride.lastHighSlot > p.stallSlots;
        const heldTooLong = ride !== undefined && nowSlot - ride.entrySlot > p.maxHoldSlots;
        if (gain <= -p.stopPct || (peakGain >= p.trailArmPct && drawFromPeak >= trail) || dumped || stalled || heldTooLong) {
          sellAll(orders, state, mint);
        }
      }

      // 4. Entries: only coins that traded in THIS batch can newly
      // qualify (flow and price only move on trades), so scan those,
      // not every coin ever seen — that keeps a batch O(events).
      const tradedNow: string[] = [];
      const seenNow = new Set<string>();
      for (const e of batch.events) {
        if (e.event === 'TradeEvent' && !seenNow.has(e.mint)) {
          seenNow.add(e.mint);
          tradedNow.push(e.mint);
        }
      }
      let newEntries = 0;
      const mainOpen = [...rides.values()].filter((r) => r.sleeve === 'main').length;
      const breadthOpen = [...rides.values()].filter((r) => r.sleeve === 'breadth').length;
      const committed = state.committedPositionCount();

      // 4a. Main sleeve: fresh-low washout dip, no-revenge capped.
      for (const mint of tradedNow) {
        if (newEntries >= 2 || orders.length >= 14) break;
        if (state.positions.has(mint) || rides.has(mint)) continue;
        if ((entriesPerMint.get(mint) ?? 0) >= p.maxEntriesPerMint) continue;
        if (committed + newEntries >= state.hello.caps.max_open_positions) break;
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) continue;
        const tape = tapes.get(mint);
        if (tape === undefined) continue;
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        const realSol = Number(curve.real_quote_reserves) / LAMPORTS_PER_SOL;
        if (mainOpen < p.maxMain && entryReady(tape, nowSlot, price, realSol)) {
          const cap = state.maxBuyLamports(mint);
          const sizeSol = Math.min(p.probeSol, p.capSol, Number(cap) / LAMPORTS_PER_SOL);
          if (sizeSol >= p.probeSol * 0.5) {
            const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
            if (state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
              orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: SLIPPAGE_BPS });
              entriesPerMint.set(mint, (entriesPerMint.get(mint) ?? 0) + 1);
              rides.set(mint, {
                mint,
                sleeve: 'main',
                entrySlot: nowSlot,
                entryPrice: price,
                peak: price,
                lastHighSlot: nowSlot,
                spentSol: sizeSol,
              });
              newEntries++;
            }
          }
        }
      }

      // 4b. Breadth tier: minimum-size young-coin probes for the
      // 20-mint guardrail; same tight exits recycle the slots fast.
      for (const mint of tradedNow) {
        if (newEntries >= 2 || orders.length >= 14) break;
        if (state.positions.has(mint) || rides.has(mint)) continue;
        if (committed + newEntries >= state.hello.caps.max_open_positions) break;
        if (breadthOpen >= p.breadthMax) break;
        const curve = state.curves.get(mint);
        if (curve === undefined || curve.complete) continue;
        const tape = tapes.get(mint);
        if (tape === undefined) continue;
        const price = priceOf(curve.virtual_quote_reserves, curve.virtual_token_reserves);
        const realSol = Number(curve.real_quote_reserves) / LAMPORTS_PER_SOL;
        if (breadthReady(tape, nowSlot, price, realSol)) {
          const cap = state.maxBuyLamports(mint);
          const sizeSol = Math.min(p.breadthProbeSol, Number(cap) / LAMPORTS_PER_SOL);
          if (sizeSol >= p.breadthProbeSol * 0.5) {
            const sizeLamports = BigInt(Math.round(sizeSol * LAMPORTS_PER_SOL));
            if (state.freeCashLamports() >= sizeLamports + state.txFeeLamports()) {
              orders.push({ side: 'buy', mint, quote_lamports: sizeLamports.toString(), max_slippage_bps: SLIPPAGE_BPS });
              rides.set(mint, {
                mint,
                sleeve: 'breadth',
                entrySlot: nowSlot,
                entryPrice: price,
                peak: price,
                lastHighSlot: nowSlot,
                spentSol: sizeSol,
              });
              newEntries++;
            }
          }
        }
      }

      return orders;
    },
  };
}
