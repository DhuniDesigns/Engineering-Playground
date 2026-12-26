/** Pretend photos for the web version. These are Hafsoh's own pieces, so nothing on anyone's phone is read. */
import type { Item, Library } from './types';
const D = 86400000, now = Date.now(), wait = (t: number) => new Promise((r) => setTimeout(r, t));
const shot = (uri: any, w: number, h: number, mb: number, days: number): Item => ({ id: 's' + days, uri, kind: 'image', w, h, seconds: 0, time: now - days * D, bytes: mb * 1e6, sure: true, label: 'Screenshot' });
const vid = (name: string, uri: any, src: any, mb: number, seconds: number, days: number): Item & { src: any } => ({ id: 'v' + days, uri, src, kind: 'video', w: 1080, h: 1080, seconds, time: now - days * D, bytes: mb * 1e6, sure: true, label: name });
const set = (uri: any, mb: number, n: number, days: number): Item => { const base: Item = { id: 'c' + days, uri, kind: 'image', w: 1200, h: 900, seconds: 0, time: now - days * D, bytes: mb * 1e6, sure: true, label: 'Photo' }; return { ...base, extras: Array.from({ length: n }, (_, i) => ({ ...base, id: `c${days}-${i}`, keep: base.id })) }; };
let screenshots = [
  shot(require('../assets/demo/s1.jpg'), 1, 1, 3.4, 412), shot(require('../assets/demo/s2.jpg'), 1, 1, 2.9, 388), shot(require('../assets/demo/s3.jpg'), 1, 1, 4.1, 301), shot(require('../assets/demo/s4.jpg'), 1, 1, 2.2, 260),
  shot(require('../assets/demo/s5.jpg'), 1, 1, 3.8, 233), shot(require('../assets/demo/s6.jpg'), 1, 1, 3.1, 190), shot(require('../assets/demo/s7.jpg'), 1, 1, 2.6, 121), shot(require('../assets/demo/s8.jpg'), 1, 1, 3.3, 74)];
let videos: Item[] = [vid('Video', require('../assets/demo/v1.jpg'), require('../assets/demo/v1.mp4'), 1840, 412, 520), vid('Screen recording', require('../assets/demo/v2.jpg'), require('../assets/demo/v2.mp4'), 640, 186, 95), vid('Video', require('../assets/demo/v3.jpg'), require('../assets/demo/v3.mp4'), 310, 74, 33)];
let sets = [set(require('../assets/demo/c1.jpg'), 6.2, 2, 700), set(require('../assets/demo/c2.jpg'), 4.8, 1, 480), set(require('../assets/demo/c3.jpg'), 3.9, 1, 210)];
export const library: Library = {
  pretend: true, access: async () => 'ask', ask: async () => { await wait(250); return 'all'; },
  load: async () => { await wait(500); return { screenshots, videos, total: 14 }; },
  copies: async (step, stopped) => { for (let i = 1; i <= 12 && !stopped(); i++) { await wait(140); step(i * 1245, 14940); } return { sets, cloud: 0 }; },
  play: async (i) => (i as any).src,
  remove: async (items) => { if (!window.confirm(`Pretend question from iOS: delete ${items.length} item${items.length === 1 ? '' : 's'}?`)) return false; const g = new Set(items.map((i) => i.id)); screenshots = screenshots.filter((i) => !g.has(i.id)); videos = videos.filter((i) => !g.has(i.id)); sets = sets.map((s) => ({ ...s, extras: s.extras!.filter((e) => !g.has(e.id)) })).filter((s) => s.extras!.length); return true; },
};
