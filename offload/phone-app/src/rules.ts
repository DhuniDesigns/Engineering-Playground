import type { Item } from './types';
/** The rules that protect photos. Kept apart from the app so they can be tested alone. */

/** Which of a set of identical photos stays: a favourite first, then the oldest. */
export function pickKeeper<T extends { id: string; time: number | null; fav: boolean }>(set: T[]): { keep: T; extras: T[] } {
  const s = [...set].sort((a, b) => Number(b.fav) - Number(a.fav) || (a.time ?? Infinity) - (b.time ?? Infinity) || (a.id < b.id ? -1 : 1));
  return { keep: s[0], extras: s.slice(1).filter((x) => !x.fav) };
}

/** What may really be deleted. An extra copy is spared if the one meant to stay is going too, so one always survives. */
export function safeToRemove(bag: Item[]): Item[] {
  const going = new Set(bag.filter((i) => !i.keep).map((i) => i.id)), seen = new Set<string>();
  return bag.filter((i) => { if (seen.has(i.id)) return false; seen.add(i.id); return !(i.keep && (going.has(i.keep) || i.keep === i.id)); });
}

/** A fair guess at a file's size when it only lives in iCloud. */
export const guess = (kind: 'image' | 'video', w: number, h: number, seconds: number) =>
  Math.round(kind === 'video' ? seconds * Math.min(6_500_000, Math.max(150_000, w * h * 0.95)) : Math.max(60_000, w * h * 0.28));

/** Groups that could hold identical photos: the same kind, shape and length. */
export function lookalikes<T extends { kind: string; w: number; h: number; seconds: number }>(all: T[]): T[][] {
  const m = new Map<string, T[]>();
  for (const a of all) { const k = `${a.kind}|${a.w}|${a.h}|${Math.round(a.seconds * 10)}`; const l = m.get(k); if (l) l.push(a); else m.set(k, [a]); }
  return [...m.values()].filter((l) => l.length > 1).sort((a, b) => a.length - b.length);
}

/** Shots taken within a few seconds of each other in the same shape: usually several tries at one photo. */
export function moments(photos: Item[], gap = 3000): Item[] {
  const l = photos.filter((p) => p.time).sort((a, b) => a.time! - b.time!), out: Item[][] = []; let run: Item[] = [];
  const close = () => { if (run.length > 1) out.push(run); run = []; };
  for (const p of l) { const q = run.at(-1); if (q && (p.time! - q.time! > gap || p.w !== q.w || p.h !== q.h)) close(); run.push(p); }
  close();
  return out.sort((a, b) => b.length - a.length || b[0].time! - a[0].time!).flatMap((g) => { const mates = g.map(({ id, uri }) => ({ id, uri })); return g.map((p, i) => ({ ...p, moment: { n: i, mates } })); });
}

/** Rows for the picking grid: a heading for each month, then photos three at a time. */
export type GridRow = { key: string; month: string; ids: string[] } | { key: string; items: Item[] };
export function byMonth(items: Item[], across = 3, one?: string): GridRow[] {
  const m = new Map<string, Item[]>();
  for (const i of items) { const k = one ? one : i.time ? new Date(i.time).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'No date'; const l = m.get(k); if (l) l.push(i); else m.set(k, [i]); }
  return [...m].flatMap(([month, l]) => [{ key: 'm' + month, month, ids: l.map((i) => i.id) }, ...Array.from({ length: Math.ceil(l.length / across) }, (_, n) => ({ key: `${month}${n}`, items: l.slice(n * across, n * across + across) }))]);
}
