import { levelIds, levelMeta } from '../content/levels';
import type { Tier } from './types';

/** How many levels each difficulty tier contributes to one 15-level playthrough. */
export const tierQuota: Record<Tier, number> = { 1: 3, 2: 3, 3: 4, 4: 3, 5: 2 };

/** An agreement the player has never signed is this many times as likely to be drawn as one they have. */
export const unplayedWeight = 4;

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Weighted sampling without replacement (Efraimidis–Spirakis): each item gets the key u^(1/w)
 * for a uniform u, and the largest keys win.
 */
function weightedSample<T>(items: T[], count: number, weight: (item: T) => number, random: () => number): T[] {
  return items
    .map(item => ({ item, key: (1 - random()) ** (1 / weight(item)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map(entry => entry.item);
}

/**
 * Draws a fresh random run that still ramps up in difficulty, favouring agreements the player
 * hasn't signed yet. Played ones can still appear, so runs stay varied once most are discovered.
 */
export function pickRun(played: readonly string[] = [], random: () => number = Math.random): string[] {
  const seen = new Set(played);
  return ([1, 2, 3, 4, 5] as const).flatMap(tier => {
    const pool = levelIds.filter(id => levelMeta[id].tier === tier);
    const picked = weightedSample(pool, tierQuota[tier], id => (seen.has(id) ? 1 : unplayedWeight), random);
    // Keep the order within a tier unbiased, so unplayed agreements don't always come first.
    return shuffle(picked, random);
  });
}
