/** Pretend photos for the web version. These are Hafsoh's own pieces, so nothing on anyone's phone is read. */
import { moments } from './rules';
import type { Item, Library } from './types';
const D = 86400000, now = Date.now(), wait = (t: number) => new Promise((r) => setTimeout(r, t));
const shot = (uri: any, w: number, h: number, mb: number, days: number): Item => ({ id: 's' + days, uri, kind: 'image', w, h, seconds: 0, time: now - days * D, bytes: mb * 1e6, sure: true, label: 'Screenshot' });
const vid = (name: string, uri: any, src: any, mb: number, seconds: number, days: number): Item & { src: any } => ({ id: 'v' + days, uri, src, kind: 'video', w: 1080, h: 1080, seconds, time: now - days * D, bytes: mb * 1e6, sure: true, label: name });
const set = (uri: any, mb: number, n: number, days: number): Item => { const base: Item = { id: 'c' + days, uri, kind: 'image', w: 1200, h: 900, seconds: 0, time: now - days * D, bytes: mb * 1e6, sure: true, label: 'Photo' }; return { ...base, extras: Array.from({ length: n }, (_, i) => ({ ...base, id: `c${days}-${i}`, keep: base.id })) }; };
let screenshots = [
  shot(require('../assets/demo/s1.jpg'), 1, 1, 3.4, 412), shot(require('../assets/demo/s2.jpg'), 1, 1, 2.9, 388), shot(require('../assets/demo/s3.jpg'), 1, 1, 4.1, 301), shot(require('../assets/demo/s4.jpg'), 1, 1, 2.2, 260),
  shot(require('../assets/demo/s5.jpg'), 1, 1, 3.8, 233), shot(require('../assets/demo/s6.jpg'), 1, 1, 3.1, 190), shot(require('../assets/demo/s7.jpg'), 1, 1, 2.6, 121), shot(require('../assets/demo/s8.jpg'), 1, 1, 3.3, 74)];
let videos: Item[] = [vid('Video', require('../assets/demo/v1.jpg'), require('../assets/demo/v1.mp4'), 1840, 412, 520), vid('Screen recording', require('../assets/demo/v2.jpg'), require('../assets/demo/v2.mp4'), 640, 186, 95), vid('Video', require('../assets/demo/v3.jpg'), require('../assets/demo/v3.mp4'), 310, 74, 33)];
const photo = (uri: any, mb: number, time: number, k: string): Item => ({ id: 'p' + k, uri, kind: 'image', w: 1200, h: 900, seconds: 0, time, bytes: mb * 1e6, sure: true, label: 'Photo' });
const C = [require('../assets/demo/c1.jpg'), require('../assets/demo/c2.jpg'), require('../assets/demo/c3.jpg')];
let photos: Item[] = Array.from({ length: 21 }, (_, i) => photo(C[Math.floor(i / 3) % 3], 2.1 + ((i * 7) % 5) * 0.6, now - (640 - Math.floor(i / 3) * 61) * D + (i % 3) * 1400, String(i)));
let recordings: Item[] = [videos[1], vid('Screen recording', require('../assets/demo/v3.jpg'), require('../assets/demo/v3.mp4'), 288, 91, 160)]; videos = [videos[0], videos[2]];
let files: Item[] = [['Workshop slides.key', 412, 300], ['Invoice March.pdf', 2.1, 280], ['Fonts.zip', 96, 410], ['Voice note.m4a', 18, 120], ['Old brand guide.pdf', 64, 520]].map(([n, mb, d]) => ({ id: 'f' + n, uri: null, kind: 'file' as const, w: 0, h: 0, seconds: 0, time: now - (d as number) * D, bytes: (mb as number) * 1e6, sure: true, label: n as string }));
let sets = [set(require('../assets/demo/c1.jpg'), 6.2, 2, 700), set(require('../assets/demo/c2.jpg'), 4.8, 1, 480), set(require('../assets/demo/c3.jpg'), 3.9, 1, 210)];
export const library: Library = {
  pretend: true, access: async () => 'ask', ask: async () => { await wait(250); return 'all'; },
  load: async () => { await wait(500); return { screenshots, videos, recordings, photos, moments: moments(photos) }; },
  folder: async () => { await wait(300); return { name: 'Downloads', items: files }; },
  copies: async (step, stopped) => { for (let i = 1; i <= 12 && !stopped(); i++) { await wait(140); step(i * 1245, 14940); } return { sets, cloud: 0 }; },
  play: async (i) => (i as any).src,
  remove: async (items, sure) => {
    const n = items.filter((i) => i.kind === 'file').length, m = items.length - n; if (n && !(await sure(n))) return []; if (m && !window.confirm(`Pretend question from iOS: delete ${m} item${m === 1 ? '' : 's'}?`)) return [];
    const g = new Set(items.map((i) => i.id)), rest = (l: Item[]) => l.filter((i) => !g.has(i.id)); screenshots = rest(screenshots); videos = rest(videos); recordings = rest(recordings); photos = rest(photos); files = rest(files); sets = sets.map((s) => ({ ...s, extras: rest(s.extras!) })).filter((s) => s.extras!.length); return [...g];
  },
};
