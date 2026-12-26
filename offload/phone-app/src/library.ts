import { Album, Asset, AssetField, MediaSubtype, MediaType, Query, getPermissionsAsync, requestPermissionsAsync, type AssetMetadata } from 'expo-media-library';
import { File } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { guess, lookalikes, pickKeeper } from './rules';
import type { Access, Item, Library } from './types';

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
    await openWeights();
    const image = () => new Query().eq(AssetField.MEDIA_TYPE, MediaType.IMAGE);
    let shots: AssetMetadata[] = [];
    if (Platform.OS === 'ios') shots = await every(() => image().contains(AssetField.MEDIA_SUBTYPES, MediaSubtype.SCREENSHOT));
    else { const al = await Album.get('Screenshots'); if (al) shots = await every(() => image().album(al)); }
    const vids = await every(() => new Query().eq(AssetField.MEDIA_TYPE, MediaType.VIDEO));
    const ready = (l: AssetMetadata[]) => l.filter((a) => !a.isFavorite).map(toItem).map((i) => { const w = weights.get(i.id); return typeof w === 'number' ? { ...i, bytes: w, sure: true } : i; });
    const screenshots = ready(shots).map((i) => ({ ...i, label: 'Screenshot' })).reverse(), videos = ready(vids).sort((a, b) => b.bytes - a.bytes);
    // Weigh the ones people see first, so the numbers are real where it matters.
    await pool([...videos.slice(0, 60), ...screenshots.slice(0, 60)], 6, () => false, async (i) => { const w = await weigh(i.id); if (typeof w === 'number') { i.bytes = w; i.sure = true; } });
    keepWeights();
    return { screenshots, videos: videos.sort((a, b) => b.bytes - a.bytes), total: shots.length + vids.length };
  },

  async copies(onStep, stopped) {
    await openWeights();
    const all = await every(() => new Query()), fav = new Set(all.filter((a) => a.isFavorite).map((a) => a.id));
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

  play: async (i) => ({ uri: await new Asset(i.id).getUri() }),

  async remove(items) {
    const ids: string[] = [];
    for (const i of items) {
      try { await new Asset(i.id).getInfo(); } catch { continue; }                         // Already gone.
      if (i.keep) { try { await new Asset(i.keep).getInfo(); } catch { continue; } }        // Its twin has gone, so this one stays.
      ids.push(i.id);
    }
    if (!ids.length) return true;
    try { await Asset.delete(ids.map((id) => new Asset(id))); }
    catch { let left = 0; for (const id of ids.slice(0, 3)) { try { await new Asset(id).getInfo(); left++; } catch { /* gone */ } } return left === 0; }
    return true;
  },
};
