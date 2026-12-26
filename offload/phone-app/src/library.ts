import { Album, Asset, AssetField, MediaSubtype, MediaType, Query, getPermissionsAsync, requestPermissionsAsync, type AssetMetadata } from 'expo-media-library';
import { Directory, File } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { guess, lookalikes, moments, pickKeeper } from './rules';
import type { Access, Item, Library, Scan } from './types';

let whole: AssetMetadata[] = [], place: Directory | null = null;      // The chosen folder is held on to, because letting go of it ends our access.
const NEWEST = { key: AssetField.CREATION_TIME, ascending: false } as const, PAGE = 1000;
const toAccess = (p: Awaited<ReturnType<typeof getPermissionsAsync>>): Access => (p.granted ? (p.accessPrivileges === 'limited' ? 'some' : 'all') : p.canAskAgain ? 'ask' : 'no');

async function every(make: () => Query): Promise<AssetMetadata[]> {
  const out: AssetMetadata[] = [];
  for (let from = 0; ; from += PAGE) { const page = await make().orderBy(NEWEST).offset(from).limit(PAGE).exeForMetadata(); out.push(...page); if (page.length < PAGE) return out; }
}
const toItem = (a: AssetMetadata): Item => {
  const kind = a.mediaType === MediaType.VIDEO ? 'video' : 'image', w = a.width ?? 0, h = a.height ?? 0, raw = a.duration ?? 0, seconds = kind === 'video' ? (Platform.OS === 'android' && raw > 1000 ? raw / 1000 : raw) : 0;
  const recording = a.mediaSubtypes?.includes(MediaSubtype.SCREEN_RECORDING) || /^(screen[ _-]?record|rpreplay)/i.test(a.filename ?? '');
  return { id: a.id, uri: { uri: a.id }, kind, w, h, seconds, time: a.creationTime, bytes: guess(kind, w, h, seconds), sure: false, label: kind === 'video' ? (recording ? 'Screen recording' : 'Video') : a.mediaSubtypes?.includes(MediaSubtype.SCREENSHOT) ? 'Screenshot' : 'Photo' };
};

/* Real sizes, remembered between visits. A file that lives only in iCloud is never fetched just to be weighed. */
type Weight = number | 'cloud';
const weights = new Map<string, Weight>(); let loaded = false;
async function openWeights() { if (loaded) return; loaded = true; try { for (const [k, v] of JSON.parse((await AsyncStorage.getItem('weights')) ?? '[]')) weights.set(k, v); } catch { /* start fresh */ } }
const keepWeights = () => AsyncStorage.setItem('weights', JSON.stringify([...weights].filter(([, v]) => v !== 'cloud'))).catch(() => {});
async function local(id: string): Promise<File | null> {
  const a = new Asset(id);
  if (Platform.OS === 'ios' && (await a.getIsInCloud())) return null;
  return new File(await a.getUri());
}
async function weigh(id: string): Promise<Weight> {
  const w = weights.get(id); if (w !== undefined) return w;
  let v: Weight = 'cloud'; try { const f = await local(id); if (f?.size) v = f.size; } catch { /* treat as out of reach */ }
  weights.set(id, v); return v;
}
async function pool<T>(list: T[], lanes: number, stopped: () => boolean, f: (x: T) => Promise<void>) { let i = 0; await Promise.all(Array.from({ length: lanes }, async () => { while (i < list.length && !stopped()) await f(list[i++]); })); }

export const library: Library = {
  pretend: false,
  access: async () => toAccess(await getPermissionsAsync(false, ['photo', 'video'])),
  ask: async () => toAccess(await requestPermissionsAsync(false, ['photo', 'video'])),

  async load() {
    await openWeights(); whole = await every(() => new Query());
    const android = new Set<string>(); if (Platform.OS === 'android') { const al = await Album.get('Screenshots').catch(() => null); if (al) for (const a of await every(() => new Query().album(al))) android.add(a.id); }
    const out: Scan = { recordings: [], videos: [], screenshots: [], moments: [], photos: [] };
    for (const a of whole) {
      if (a.isFavorite || (a.mediaType !== MediaType.IMAGE && a.mediaType !== MediaType.VIDEO)) continue;
      const i = toItem(a), w = weights.get(i.id); if (typeof w === 'number') { i.bytes = w; i.sure = true; } if (android.has(i.id) && i.kind === 'image') i.label = 'Screenshot';
      (i.label === 'Screen recording' ? out.recordings : i.kind === 'video' ? out.videos : i.label === 'Screenshot' ? out.screenshots : out.photos).push(i);
    }
    const heavy = (l: Item[]) => l.sort((a, b) => b.bytes - a.bytes); heavy(out.recordings); heavy(out.videos); out.screenshots.reverse(); out.photos.reverse();     // Heaviest film first, oldest pictures first.
    await pool([...out.recordings.slice(0, 40), ...out.videos.slice(0, 60), ...out.screenshots.slice(0, 60), ...out.photos.slice(0, 40)], 6, () => false, async (i) => { const w = await weigh(i.id); if (typeof w === 'number') { i.bytes = w; i.sure = true; } });
    heavy(out.recordings); heavy(out.videos); out.moments = moments(out.photos); keepWeights();
    return out;
  },

  async copies(onStep, stopped) {
    await openWeights();
    const all = whole.length ? whole : await every(() => new Query()), fav = new Set(all.filter((a) => a.isFavorite).map((a) => a.id));
    const groups = lookalikes(all.filter((a) => a.mediaType === MediaType.IMAGE || a.mediaType === MediaType.VIDEO).map(toItem)), of = groups.reduce((n, g) => n + g.length, 0);
    const sets: Item[] = []; let done = 0, cloud = 0;
    for (const g of groups) {
      if (stopped()) break;
      const same = new Map<number, Item[]>();
      await pool(g, 6, stopped, async (i) => { const w = await weigh(i.id); if (++done % 25 === 0) onStep(done, of); if (w === 'cloud') { cloud++; return; } i.bytes = w; i.sure = true; const l = same.get(w); if (l) l.push(i); else same.set(w, [i]); });
      for (const l of same.values()) {
        if (l.length < 2 || stopped()) continue;
        const prints = new Map<string, Item[]>();           // Same size is a hint. Only the same contents counts.
        for (const i of l) { try { const f = await local(i.id), md5 = f?.info({ md5: true }).md5; if (!md5) continue; const p = prints.get(md5); if (p) p.push(i); else prints.set(md5, [i]); } catch { /* skip it */ } }
        for (const p of prints.values()) if (p.length > 1) { const { keep, extras } = pickKeeper(p.map((i) => ({ ...i, fav: fav.has(i.id) }))); if (extras.length) sets.push({ ...keep, extras: extras.map((e) => ({ ...e, keep: keep.id })) }); }
      }
    }
    keepWeights(); onStep(of, of);
    return { sets: sets.sort((a, b) => b.bytes * b.extras!.length - a.bytes * a.extras!.length), cloud };
  },

  async folder() {
    let dir: Directory; try { dir = await Directory.pickDirectoryAsync(); } catch { return null; }
    place = dir; const items: Item[] = [], todo: [Directory, number][] = [[dir, 0]];
    while (todo.length && items.length < 5000) {
      const [d, deep] = todo.pop()!; let l: (Directory | File)[]; try { l = d.list(); } catch { continue; }
      for (const f of l) {
        if (f.name.startsWith('.')) continue;
        if (f instanceof Directory) { if (deep < 4 && !/\.(app|bundle|pages|key|numbers|photoslibrary|band|logicx)$/i.test(f.name)) todo.push([f, deep + 1]); continue; }
        const bytes = f.size ?? 0; if (!bytes) continue; let time: number | null = null; try { time = f.info().modificationTime ?? null; } catch { /* no date */ }
        items.push({ id: f.uri, uri: /\.(jpe?g|png|heic|webp|gif)$/i.test(f.name) ? { uri: f.uri } : null, kind: 'file', w: 0, h: 0, seconds: 0, time: time && time < 1e12 ? time * 1000 : time, bytes, sure: true, label: f.name });
      }
    }
    return { name: place.name, items: items.sort((a, b) => b.bytes - a.bytes) };
  },

  play: async (i) => ({ uri: await new Asset(i.id).getUri() }),

  async remove(items, sureAboutFiles) {
    const files = items.filter((i) => i.kind === 'file'), gone: string[] = [], ids: string[] = [];
    if (files.length && !(await sureAboutFiles(files.length))) return [];
    for (const i of items) {
      if (i.kind === 'file') continue;
      try { await new Asset(i.id).getInfo(); } catch { gone.push(i.id); continue; }         // Already gone.
      if (i.keep) { try { await new Asset(i.keep).getInfo(); } catch { continue; } }        // Its twin has gone, so this one stays.
      ids.push(i.id);
    }
    if (ids.length) {
      try { await Asset.delete(ids.map((id) => new Asset(id))); gone.push(...ids); }
      catch { let left = 0; for (const id of ids.slice(0, 3)) { try { await new Asset(id).getInfo(); left++; } catch { /* gone */ } } if (left) return gone; gone.push(...ids); }   // They said no: leave the files alone too.
    }
    for (const i of files) { try { const f = new File(i.id); if (f.size === i.bytes) { f.delete(); gone.push(i.id); } } catch { /* it stays in the bag */ } }
    return gone;
  },
};
