import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeInDown, FadeOut, FadeOutUp, useAnimatedScrollHandler, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowCounterClockwise } from 'phosphor-react-native/src/icons/ArrowCounterClockwise';
import { CardsThree } from 'phosphor-react-native/src/icons/CardsThree';
import { CaretRight } from 'phosphor-react-native/src/icons/CaretRight';
import { Check } from 'phosphor-react-native/src/icons/Check';
import { SquaresFour } from 'phosphor-react-native/src/icons/SquaresFour';
import { Tote } from 'phosphor-react-native/src/icons/Tote';
import { X } from 'phosphor-react-native/src/icons/X';
import { BAG, Bag, type BagHandle, type Look, type Spot } from './src/Bag';
import { Card, type Dir } from './src/Card';
import { Grid } from './src/Grid';
import { library } from './src/library';
import { safeToRemove } from './src/rules';
import { F, count, size, useTheme } from './src/theme';
import { Tile } from './src/Tile';
import type { Access, Item, Pile, Scan } from './src/types';
import { Button, Press, Rolling, buzz } from './src/ui';

type Screen = 'hello' | 'home' | 'deck' | 'grid' | 'bag' | 'out' | 'done';
type Bagged = Item & { from: Pile };
type Step = { id: string; dir: Dir; added: string[] };
const PILES: { key: Pile; name: string; what: string; none: string; art: any; bag: string }[] = [
  { key: 'copies', name: 'Exact copies', what: 'The same photo twice', none: 'No copies found', art: require('./assets/objects/copies.png'), bag: 'copies' },
  { key: 'recordings', name: 'Screen recordings', what: 'Often big, rarely needed', none: 'None left', art: require('./assets/objects/film.png'), bag: 'film' },
  { key: 'videos', name: 'Videos', what: 'Biggest first', none: 'None left', art: require('./assets/objects/big.png'), bag: 'big' },
  { key: 'screenshots', name: 'Screenshots', what: 'Oldest first', none: 'None left', art: require('./assets/objects/screenshots.png'), bag: 'screenshots' },
  { key: 'moments', name: 'Same moment', what: 'Several tries at one shot', none: 'None found', art: require('./assets/objects/camera.png'), bag: 'camera' },
  { key: 'photos', name: 'All photos', what: 'Oldest first', none: 'None left', art: require('./assets/objects/polaroid.png'), bag: 'polaroid' },
  { key: 'files', name: 'Files', what: 'Choose a folder to go through', none: 'Nothing left in that folder', art: require('./assets/objects/installers.png'), bag: 'installers' },
];
const pileOf = (k: Pile) => PILES.find((p) => p.key === k)!, sum = (l: Item[]) => l.reduce((a, i) => a + i.bytes, 0), worth = (l: Item[]) => l.reduce((a, i) => a + i.bytes * (i.extras?.length ?? 1), 0), many = (l: Item[]) => l.reduce((a, i) => a + (i.extras?.length ?? 1), 0);
const mark = (pile: Pile, id: string) => (pile === 'copies' ? 'copies:' : '') + id;
const sureAboutFiles = (n: number) => { const a = `Delete ${count(n, 'file')} for good?`, b = 'Files don’t go to Recently Deleted. In iCloud Drive they leave your other devices too.'; return Platform.OS === 'web' ? Promise.resolve(window.confirm(`${a} ${b}`)) : new Promise<boolean>((yes) => Alert.alert(a, b, [{ text: 'Keep them', style: 'cancel', onPress: () => yes(false) }, { text: 'Delete', style: 'destructive', onPress: () => yes(true) }], { cancelable: false })); };
const PAD = 20;

function Offload() {
  const t = useTheme(), { width: W, height: H } = useWindowDimensions(), inset = useSafeAreaInsets(), w = Math.min(W, 480), inner = w - PAD * 2, small = H < 700;
  const [screen, setScreen] = useState<Screen | null>(null), [access, setAccess] = useState<Access>('ask');
  const [scan, setScan] = useState<Scan | null>(null), [copies, setCopies] = useState<Item[] | null>(null), [folder, setFolder] = useState<{ name: string; items: Item[] } | null>(null), [looking, setLooking] = useState<{ done: number; of: number } | null>(null), [cloud, setCloud] = useState(0);
  const [kept, setKept] = useState<Set<string>>(new Set()), [bagged, setBagged] = useState<Bagged[]>([]);
  const [deck, setDeck] = useState<{ pile: Pile; items: Item[] } | null>(null), [at, setAt] = useState(0), [steps, setSteps] = useState<Step[]>([]), [picked, setPicked] = useState<Set<string>>(new Set());
  const [asking, setAsking] = useState(false), [freed, setFreed] = useState({ bytes: 0, n: 0, files: 0, sure: true }), [note, setNote] = useState(''), [plus, setPlus] = useState<{ n: number; text: string } | null>(null);
  const bag = useRef<BagHandle>(null), alive = useRef(true), working = useRef(false), restored = useRef(false), from = useRef<Screen>('home');
  const near = useSharedValue(0), scroll = useSharedValue(0), onScroll = useAnimatedScrollHandler((e) => { scroll.set(e.contentOffset.y); });

  const load = useCallback(async () => {
    try { const r = await library.load(); if (!alive.current) return; setScan(r); } catch { setScan((s) => s ?? { recordings: [], videos: [], screenshots: [], moments: [], photos: [] }); setNote('I could not read your photos just now. Close the app and open it again.'); }
    setLooking({ done: 0, of: 0 }); let last = 0;
    try { const c = await library.copies((done, of) => { if (Date.now() - last > 200 || done === of) { last = Date.now(); setLooking({ done, of }); } }, () => !alive.current); if (alive.current) { setCopies(c.sets); setCloud(c.cloud); } } catch { setCopies((c) => c ?? []); }
    setLooking(null);
  }, []);
  useEffect(() => {
    alive.current = true;
    (async () => {
      try { const s = JSON.parse((await AsyncStorage.getItem('choices')) ?? 'null'); if (s && !library.pretend) { setKept(new Set(s.kept)); setBagged(s.bagged); } } catch { /* first time */ }
      restored.current = true; const a = await library.access().catch(() => 'ask' as Access); setAccess(a);
      if (a === 'all' || a === 'some') { setScreen('home'); load(); } else setScreen('hello');
    })();
    return () => { alive.current = false; };
  }, [load]);
  useEffect(() => { if (!restored.current || library.pretend) return; const s = setTimeout(() => { AsyncStorage.setItem('choices', JSON.stringify({ kept: [...kept], bagged: bagged.filter((i) => i.kind !== 'file').map(({ moment, ...i }) => i) })).catch(() => {}); }, 500); return () => clearTimeout(s); }, [kept, bagged]);
  useEffect(() => { if (!plus) return; const s = setTimeout(() => setPlus(null), 900); return () => clearTimeout(s); }, [plus]);

  const inBag = useMemo(() => new Set(bagged.map((i) => i.id)), [bagged]);
  const waiting = useMemo(() => {                                  // What is still to go through in each pile.
    const free = (l?: Item[] | null) => l?.filter((i) => !kept.has(i.id) && !inBag.has(i.id)) ?? null;
    return { recordings: free(scan?.recordings), videos: free(scan?.videos), screenshots: free(scan?.screenshots), moments: free(scan?.moments)?.filter((i) => i.moment!.mates.some((m) => m.id !== i.id && !inBag.has(m.id))) ?? null, photos: free(scan?.photos), files: free(folder?.items),
      copies: copies?.filter((i) => !kept.has('copies:' + i.id) && !inBag.has(i.id)).map((i) => ({ ...i, extras: i.extras!.filter((e) => !inBag.has(e.id)) })).filter((i) => i.extras!.length) ?? null } as Record<Pile, Item[] | null>;
  }, [scan, copies, folder, kept, inBag]);
  const bytes = sum(bagged), sure = bagged.every((i) => i.sure), after = PILES.find((p) => p.key !== deck?.pile && p.key !== 'files' && waiting[p.key]?.length);

  const go = useCallback((s: Screen) => { scroll.set(withTiming(0, { duration: 260 })); setNote(''); setScreen(s); }, [scroll]);
  const start = async (pile: Pile, how: 'deck' | 'grid' = 'deck') => {
    let l = waiting[pile]; if (pile === 'files' && !l?.length) { const f = await library.folder(); if (!f) return; setFolder(f); l = f.items.filter((i) => !kept.has(i.id) && !inBag.has(i.id)); if (!l.length) { setNote(`There are no files to go through in ${f.name}.`); return; } }
    if (!l?.length) return; setDeck({ pile, items: l }); setAt(0); setSteps([]); setPicked(new Set()); go(how);
  };
  const now = deck?.items[at];
  const pop = (l: Item[]) => setPlus((p) => ({ n: (p?.n ?? 0) + 1, text: `+${size(sum(l))}` }));
  const decide = useCallback((dir: Dir) => {
    if (!deck || !now) return; const add = dir === 'bag' ? (now.extras ?? [now]).map((i) => ({ ...i, from: deck.pile })) : [];
    if (add.length) { setBagged((b) => [...b.filter((i) => !add.some((a) => a.id === i.id)), ...add]); pop(add); } else setKept((k) => new Set(k).add(mark(deck.pile, now.id)));
    setSteps((s) => [...s, { id: now.id, dir, added: add.map((a) => a.id) }]); setAt((a) => a + 1);
  }, [deck, now]);
  const undo = () => { const s = steps.at(-1); if (!s || !deck) return; buzz.tick(); if (s.dir === 'bag') setBagged((b) => b.filter((i) => !s.added.includes(i.id))); else setKept((k) => { const n = new Set(k); n.delete(mark(deck.pile, s.id)); return n; }); setSteps((l) => l.slice(0, -1)); setAt((a) => a - 1); };
  const land = useCallback(() => { buzz.land(); bag.current?.hop(); }, []);

  /* The grid shows what is still waiting; for copies it shows only the ones that can go. */
  const gridItems = useMemo(() => {
    if (screen === 'out') return [...bagged].sort((a, b) => b.bytes - a.bytes);
    const l = screen === 'grid' && deck ? (waiting[deck.pile] ?? []).flatMap((i) => i.extras ?? [i]) : [];
    return deck && ['copies', 'moments'].includes(deck.pile) ? l.sort((a, b) => (b.time ?? 0) - (a.time ?? 0)) : l;
  }, [screen, bagged, deck, waiting]);
  const chosen = useMemo(() => gridItems.filter((i) => picked.has(i.id)), [gridItems, picked]);
  const bagPicked = () => { if (!deck || !chosen.length) return; const ids = new Set(chosen.map((i) => i.id)); setBagged((b) => [...b.filter((i) => !ids.has(i.id)), ...chosen.map((i) => ({ ...i, from: deck.pile }))]); pop(chosen); setPicked(new Set()); land(); };
  const takeOut = (l: Item[]) => { const ids = new Set(l.map((i) => i.id)); buzz.tick(); setBagged((b) => b.filter((x) => !ids.has(x.id))); };
  const swap = () => { if (!deck) return; const l = waiting[deck.pile] ?? []; setDeck({ pile: deck.pile, items: l }); setAt(0); setSteps([]); setPicked(new Set()); go(screen === 'deck' ? 'grid' : 'deck'); };

  const zipped = async () => {
    if (working.current) return; working.current = true; setAsking(true);
    const out = safeToRemove(bagged); let ids: string[] = []; try { ids = await library.remove(out, sureAboutFiles); } catch { ids = []; }
    working.current = false; setAsking(false); const gone = new Set(ids), went = out.filter((i) => gone.has(i.id));
    if (!went.length) { setNote('Nothing was deleted. Your bag is just as you left it.'); bag.current?.open(); return; }
    buzz.done(); setFreed({ bytes: sum(went), n: went.length, files: went.filter((i) => i.kind === 'file').length, sure: went.every((i) => i.sure) });
    const rest = (l: Item[]) => l.filter((i) => !gone.has(i.id));
    setScan((s) => s && { recordings: rest(s.recordings), videos: rest(s.videos), screenshots: rest(s.screenshots), moments: rest(s.moments), photos: rest(s.photos) }); setFolder((f) => f && { ...f, items: rest(f.items) }); setCopies((c) => c && rest(c).map((i) => ({ ...i, extras: rest(i.extras!) })).filter((i) => i.extras!.length));
    const spared = new Set(bagged.filter((i) => !out.includes(i)).map((i) => i.id)); setBagged((b) => b.filter((i) => !gone.has(i.id) && !spared.has(i.id))); setDeck(null); go('done');
  };
  const openBag = () => { if (!bagged.length || screen === 'bag' || screen === 'done' || screen === 'hello') return; from.current = screen === 'out' ? 'home' : (screen ?? 'home'); go('bag'); };
  const back = useCallback(() => { if (screen === 'out') go('bag'); else if (screen === 'bag' && from.current !== 'bag' && deck && now) go(from.current); else go('home'); }, [screen, deck, now, go]);
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (asking) return true; if (screen && !['home', 'hello'].includes(screen)) { back(); return true; } return false; }); return () => b.remove(); }, [screen, asking, back]);

  /* One frame for every screen: a bar on top, one left edge, one action at the bottom, and the bag in between. */
  const top = inset.top + 8, low = inset.bottom + 14, barH = 44, under = top + barH + 12, dock = 58, cardH = H - under - dock - low - 36, half = (inner - 116) / 2, headH = 98, stage = small ? 190 : 248;
  const mid = under + (small ? 208 : 246) + (H - low - 54 - 16 - (under + (small ? 208 : 246))) / 2, room = H - low - 54 - 16 - (under + (small ? 208 : 246));
  const spot: Spot = screen === 'deck' ? { x: W / 2, y: H - low - dock / 2 - 4, scale: 0.35 } : screen === 'grid' ? { x: (W - w) / 2 + PAD + 34, y: H - low - 32, scale: 0.29 } : screen === 'out' ? { x: W / 2, y: H + 200, scale: 0.3 }
    : screen === 'bag' ? { x: W / 2, y: mid, scale: Math.min(1.08, Math.max(0.6, room / BAG)) } : screen === 'done' || screen === 'hello' ? { x: W / 2, y: top + (H - top - (small ? 300 : 330)) / 2 + 8, scale: small ? 0.86 : 1.1 } : { x: W / 2, y: top + headH + stage / 2, scale: stage / 262 };
  const look: Look = { items: Object.fromEntries(PILES.map((p) => [p.bag, screen !== 'done' && bagged.some((i) => i.from === p.key)])), bytes: screen === 'done' ? freed.bytes : bytes, mood: screen === 'done' ? 'happy' : bytes > 3e9 ? 'stuffed' : 'calm', zip: screen === 'bag' && bagged.length > 0 && !asking, ...(screen === 'done' ? { shut: true } : screen === 'bag' ? {} : { shut: false }) };

  const col = { width: w, alignSelf: 'center', paddingHorizontal: PAD } as const, foot = { position: 'absolute', left: (W - w) / 2 + PAD, width: inner, bottom: low } as const;
  const h1 = (s: string) => <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={[st.h1, { color: t.ink }]}>{s}</Text>, p = (s: string) => <Text maxFontSizeMultiplier={1.4} style={[st.p, { color: t.ink2 }]}>{s}</Text>;
  const show = { entering: FadeIn.duration(200), exiting: FadeOut.duration(110) }, total = PILES.reduce((n, q) => n + (['moments', 'photos', 'files'].includes(q.key) ? 0 : worth(waiting[q.key] ?? [])), 0);
  const round = (label: string, icon: ReactNode, onPress: () => void, disabled = false) => <Press label={label} onPress={onPress} disabled={disabled} style={[st.round, { backgroundColor: t.soft }]}>{icon}</Press>;
  const bar = (title: string, sub: string, right?: ReactNode, close = back) => <View style={[st.bar, col, { position: 'absolute', top, left: (W - w) / 2, zIndex: 20 }]}>{round('Close', <X size={20} color={t.ink} weight="bold" />, close)}<View pointerEvents="none" style={st.title}><Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[st.rowA, { color: t.ink }]}>{title}</Text>{!!sub && <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[st.small, st.tab, { color: t.ink2, lineHeight: 18 }]}>{sub}</Text>}</View><View style={{ flex: 1 }} />{right}</View>;
  if (!screen) return <View style={{ flex: 1, backgroundColor: t.ground }} />;

  return <View style={{ flex: 1, backgroundColor: t.ground }}>
    <StatusBar style="auto" />

    {screen === 'home' && <Animated.ScrollView key="home" {...show} onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} style={StyleSheet.absoluteFill} contentContainerStyle={[col, { paddingTop: top, paddingBottom: low + (bagged.length ? 78 : 8) }]}>
      <View style={{ height: headH, justifyContent: 'flex-start' }}>{bagged.length ? <><Rolling bytes={bytes} h={56} about={!sure} />{p(`${sure ? '' : 'or so, '}in your bag. Tap it to look inside.`)}</> : <>{h1(total ? `${size(total)} to go through` : 'Let’s make some room')}{p('Left or down to bag it, right to keep it.')}</>}</View>
      <View style={{ height: stage }} />
      <View style={[st.group, { backgroundColor: t.card }]}>{PILES.map((q, i) => { const l = waiting[q.key], files = q.key === 'files', busy = l === null && !files, n = many(l ?? []);
        return <Pressable key={q.key} accessibilityRole="button" accessibilityLabel={`${q.name}. ${busy ? 'Still looking' : n ? `${n} to look at` : files ? q.what : q.none}`} disabled={!n && !files} onPress={() => start(q.key)} style={({ pressed }) => [st.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.line }, pressed && { backgroundColor: t.soft }]}>
          <Image source={q.art} style={{ width: 40, height: 50, opacity: busy || n || files ? 1 : 0.4 }} contentFit="contain" />
          <View style={{ flex: 1 }}><Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[st.rowA, { color: t.ink }]}>{q.name}</Text><Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[st.rowB, { color: t.ink2 }]}>{busy ? (q.key === 'copies' && looking?.of ? `Checked ${looking.done.toLocaleString('en-GB')} of ${looking.of.toLocaleString('en-GB')}` : 'Looking') : n ? (files ? `${count(n, 'file')} in ${folder!.name}` : q.what) : files ? (folder ? 'Choose another folder' : q.what) : q.none}</Text></View>
          {busy ? <ActivityIndicator color={t.ink2} /> : n > 0 ? <View style={{ alignItems: 'flex-end' }}><Text maxFontSizeMultiplier={1.2} style={[st.rowA, st.tab, { color: t.ink }]}>{n.toLocaleString('en-GB')}</Text><Text maxFontSizeMultiplier={1.2} style={[st.rowB, st.tab, { color: t.ink2 }]}>{size(worth(l!))}</Text></View> : null}
          {(n > 0 || files) && <CaretRight size={15} color={t.ink2} weight="bold" />}
        </Pressable>; })}</View>
      {access === 'some' && <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} style={{ paddingTop: 14 }}><Text style={[st.small, { color: t.ink2 }]}>You shared only some photos with me. <Text style={{ color: t.ink, fontFamily: F.s }}>Change it in Settings</Text></Text></Pressable>}
      {cloud > 0 && <Text style={[st.small, { color: t.ink2, paddingTop: 14 }]}>{count(cloud, 'photo')} could not be checked for copies, because the full versions are in iCloud.</Text>}
      {!!note && <Text accessibilityLiveRegion="polite" style={[st.small, { color: t.ink, paddingTop: 14 }]}>{note}</Text>}
    </Animated.ScrollView>}

    {screen === 'deck' && deck && <Animated.View key="deck" {...show} style={StyleSheet.absoluteFill}>
      {bar(pileOf(deck.pile).name, now ? `${(at + 1).toLocaleString('en-GB')} of ${deck.items.length.toLocaleString('en-GB')}` : 'All done', <View style={{ flexDirection: 'row', gap: 8 }}>{round('Undo the last swipe', <ArrowCounterClockwise size={20} color={t.ink} weight="bold" />, undo, !steps.length)}{now && round('Pick many at once', <SquaresFour size={20} color={t.ink} weight="bold" />, swap)}</View>, () => go('home'))}
      <View pointerEvents={now ? 'box-none' : 'none'} style={{ position: 'absolute', left: (W - inner) / 2, top: under, width: inner, height: cardH }}>
        {deck.items.slice(Math.max(0, at - 3), at + 3).map((i, k) => { const index = Math.max(0, at - 3) + k; return <Card key={i.id} item={i} pos={index - at} gone={steps[index]?.dir} w={inner} h={cardH} drop={cardH / 2 + 36 + dock / 2 - 14} near={near} onDecide={decide} onLand={land} />; }).reverse()}
      </View>
      {!now && <Animated.View entering={FadeIn.delay(260).duration(220)} style={[col, { position: 'absolute', left: (W - w) / 2, top: under, height: cardH, justifyContent: 'center' }]}>
        {h1('That’s the whole pile')}{p(steps.some((s) => s.dir === 'bag') ? `You bagged ${count(steps.reduce((n, s) => n + s.added.length, 0), 'thing')} and kept ${steps.filter((s) => s.dir === 'keep').length}. Nothing is deleted until you zip the bag.` : 'You kept everything. I won’t ask about these again.')}
        <View style={{ height: 22 }} /><View style={{ gap: 10 }}>{after && <Button title={`Next: ${after.name}`} onPress={() => start(after.key)} />}{bagged.length > 0 && <Button title="Look in the bag" quiet={!!after} onPress={openBag} />}{!after && !bagged.length && <Button title="Done" onPress={() => go('home')} />}</View>
      </Animated.View>}
      {now && <View pointerEvents="box-none" style={[foot, st.dock, { height: dock }]}>
        <Press label="Put in the bag" onPress={() => decide('bag')} style={[st.pill, { width: half, backgroundColor: t.btn }]}><Tote size={21} color={t.btnInk} weight="fill" /><Text maxFontSizeMultiplier={1.1} style={[st.pillText, { color: t.btnInk }]}>Bag it</Text></Press>
        <Press label="Keep" onPress={() => decide('keep')} style={[st.pill, { width: half, backgroundColor: t.card }]}><Check size={21} color={t.ink} weight="bold" /><Text maxFontSizeMultiplier={1.1} style={[st.pillText, { color: t.ink }]}>Keep</Text></Press>
      </View>}
    </Animated.View>}

    {(screen === 'grid' || screen === 'out') && <Animated.View key={screen} {...show} style={StyleSheet.absoluteFill}>
      <Grid items={gridItems} width={inner} top={under} bottom={low + 82} picked={picked} onPicked={setPicked} heavy={screen === 'out' || ['videos', 'recordings', 'files'].includes(deck!.pile)} />
      {gridItems.length > 0 && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: low + 68, backgroundColor: t.ground, zIndex: 10 }} />}
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: under - 6, backgroundColor: t.scrim, zIndex: 10 }} />
      {bar(screen === 'out' ? 'In your bag' : pileOf(deck!.pile).name, chosen.length ? `${chosen.length.toLocaleString('en-GB')} picked, ${size(sum(chosen))}` : 'Hold to enlarge', screen === 'grid' ? round('Swipe one by one', <CardsThree size={21} color={t.ink} weight="bold" />, swap) : undefined, () => go(screen === 'out' ? 'bag' : 'home'))}
      {!gridItems.length && <View style={[col, { position: 'absolute', left: (W - w) / 2, top: under + 40 }]}>{h1(screen === 'out' ? 'Your bag is empty' : 'That’s the whole pile')}<View style={{ height: 18 }} /><Button title={screen === 'grid' && after ? `Next: ${after.name}` : 'All piles'} onPress={() => (screen === 'grid' && after ? start(after.key, 'grid') : go('home'))} /></View>}
      {gridItems.length > 0 && <View style={[foot, { zIndex: 30, paddingLeft: screen === 'grid' ? 82 : 0 }]}><Button title={screen === 'out' ? (chosen.length ? `Take out ${chosen.length.toLocaleString('en-GB')}` : 'Pick what to keep') : chosen.length ? `Bag ${count(chosen.length, 'thing')}` : 'Pick a few'} disabled={!chosen.length} onPress={() => (screen === 'out' ? (takeOut(chosen), setPicked(new Set())) : bagPicked())} /></View>}
    </Animated.View>}

    {screen === 'bag' && <Animated.View key="bag" {...show} style={StyleSheet.absoluteFill}>
      {bar('Your bag', bagged.length ? count(bagged.length, 'thing') : '', bagged.length ? round('See everything in the bag', <SquaresFour size={20} color={t.ink} weight="bold" />, () => { setPicked(new Set()); go('out'); }) : undefined)}
      <View style={[col, { paddingTop: under }]}>
        {bagged.length ? <Rolling bytes={bytes} h={small ? 46 : 56} about={!sure} /> : h1('Your bag is empty')}
        {p(note || (bagged.length ? (Platform.OS === 'android' ? 'Tap one to take it out. Android deletes for good, so look twice before you zip.' : 'Tap one to take it out. Pull the zip when you’re ready.') : 'Swipe something left and it lands in here.'))}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -PAD, marginTop: 14 }} contentContainerStyle={{ paddingHorizontal: PAD, gap: 8 }}>{bagged.slice(-60).reverse().map((i) => <Tile key={i.id} item={i} w={small ? 72 : 84} h={small ? 90 : 108} out onPress={(x) => takeOut([x])} />)}</ScrollView>
      </View>
    </Animated.View>}

    {screen === 'done' && <Animated.View key="done" {...show} style={[StyleSheet.absoluteFill, col, { left: (W - w) / 2, right: undefined, alignSelf: 'auto', justifyContent: 'flex-end', paddingBottom: low, gap: 10 }]}>
      <View style={{ paddingBottom: 16 }}><Rolling bytes={freed.bytes} h={56} about={!freed.sure} />{h1('Zipped up')}{p([freed.n - freed.files > 0 && (Platform.OS === 'android' ? `${count(freed.n - freed.files, 'photo')} deleted.` : `${count(freed.n - freed.files, 'thing')} moved to Recently Deleted for about 30 days. Empty it in Photos to get the space now.`), freed.files > 0 && `${count(freed.files, 'file')} deleted for good.`].filter(Boolean).join(' '))}</View>
      {after && <Button title={`Next: ${after.name}`} onPress={() => start(after.key)} />}<Button title="Done" quiet={!!after} onPress={() => go('home')} />
    </Animated.View>}

    {screen === 'hello' && <Animated.View key="hello" {...show} style={[StyleSheet.absoluteFill, col, { left: (W - w) / 2, right: undefined, alignSelf: 'auto', justifyContent: 'flex-end', paddingBottom: low, gap: 10 }]}>
      <View style={{ paddingBottom: 16 }}>{h1('Let’s lighten your phone')}{p(access === 'no' ? 'I need to see your photos to help. Open Settings, tap Photos, and choose Full Access.' : 'Go through old photos, videos and files. They stay on your phone, and nothing goes until you say so.')}</View>
      <Button title={access === 'no' ? 'Open Settings' : 'Show me my photos'} onPress={async () => { if (access === 'no') { Linking.openSettings(); return; } const a = await library.ask().catch(() => 'no' as Access); setAccess(a); if (a === 'all' || a === 'some') { go('home'); load(); } }} />
      {library.pretend && <Text style={[st.small, { color: t.ink2, textAlign: 'center' }]}>This web version uses pretend photos.</Text>}
    </Animated.View>}

    <Bag ref={bag} spot={spot} look={look} near={near} scroll={scroll} onZipped={zipped} onTap={openBag} />
    {screen === 'home' && inset.top > 0 && <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: inset.top, backgroundColor: t.scrim }} />}
    {plus && (screen === 'deck' || screen === 'grid') && <Animated.View key={plus.n} pointerEvents="none" entering={FadeInDown.delay(screen === 'deck' ? 300 : 0).duration(200)} exiting={FadeOutUp.duration(220)} style={{ position: 'absolute', left: spot.x - 70, width: 140, top: spot.y - 82, alignItems: 'center' }}><View style={[st.plus, { backgroundColor: t.btn }]}><Text allowFontScaling={false} style={[st.small, st.tab, { color: t.btnInk, fontFamily: F.s, lineHeight: 18 }]}>{plus.text}</Text></View></Animated.View>}
    {screen === 'home' && bagged.length > 0 && <Animated.View {...show} style={foot}><Button title={`Look in the bag (${bagged.length.toLocaleString('en-GB')})`} onPress={openBag} /></Animated.View>}
    {screen === 'bag' && <Animated.View {...show} style={foot}><Button title={!bagged.length ? 'All piles' : asking ? 'Waiting for your answer' : 'Zip it for me'} disabled={asking} onPress={() => { if (!bagged.length) { go('home'); return; } setNote(''); bag.current?.close(); }} /></Animated.View>}
  </View>;
}
const st = StyleSheet.create({
  h1: { fontFamily: F.s, fontSize: 30, lineHeight: 35, letterSpacing: -0.8 }, p: { fontFamily: F.r, fontSize: 16, lineHeight: 22, marginTop: 4 }, small: { fontFamily: F.r, fontSize: 14, lineHeight: 20 }, tab: { fontVariant: ['tabular-nums'] },
  group: { borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden' }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 70, paddingLeft: 14, paddingRight: 16, paddingVertical: 9 }, rowA: { fontFamily: F.s, fontSize: 16.5, letterSpacing: -0.2 }, rowB: { fontFamily: F.r, fontSize: 14, marginTop: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', height: 44 }, title: { position: 'absolute', left: 116, right: 116, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }, round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  dock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, pill: { height: 58, borderRadius: 29, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, pillText: { fontFamily: F.s, fontSize: 16.5 }, plus: { paddingHorizontal: 12, height: 30, borderRadius: 15, justifyContent: 'center' },
});

export default function App() {
  const [fonts, failed] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  if (!fonts && !failed) return null;
  return <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><Offload /></SafeAreaProvider></GestureHandlerRootView>;
}
