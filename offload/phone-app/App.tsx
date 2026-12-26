import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowCounterClockwise } from 'phosphor-react-native/src/icons/ArrowCounterClockwise';
import { CaretRight } from 'phosphor-react-native/src/icons/CaretRight';
import { Check } from 'phosphor-react-native/src/icons/Check';
import { Tote } from 'phosphor-react-native/src/icons/Tote';
import { X } from 'phosphor-react-native/src/icons/X';
import { Bag, type BagHandle, type Look, type Spot } from './src/Bag';
import { Card, type Dir } from './src/Card';
import { library } from './src/library';
import { safeToRemove } from './src/rules';
import { F, clock, count, size, useTheme } from './src/theme';
import type { Access, Item, Pile } from './src/types';
import { Button, Press, Rolling, buzz } from './src/ui';

type Screen = 'hello' | 'home' | 'deck' | 'bag' | 'done';
type Bagged = Item & { from: Pile };
type Step = { id: string; dir: Dir; added: string[] };
const PILES: { key: Pile; name: string; none: string; art: any; bag: string }[] = [
  { key: 'screenshots', name: 'Screenshots', none: 'None left to look at', art: require('./assets/objects/screenshots.png'), bag: 'screenshots' },
  { key: 'videos', name: 'Videos', none: 'None left to look at', art: require('./assets/objects/big.png'), bag: 'big' },
  { key: 'copies', name: 'Exact copies', none: 'No copies found', art: require('./assets/objects/copies.png'), bag: 'copies' },
];
const sum = (l: Item[]) => l.reduce((a, i) => a + i.bytes, 0);

function Offload() {
  const t = useTheme(), { width: W, height: H } = useWindowDimensions(), inset = useSafeAreaInsets(), w = Math.min(W, 480), left = (W - w) / 2;
  const [screen, setScreen] = useState<Screen | null>(null), [access, setAccess] = useState<Access>('ask');
  const [piles, setPiles] = useState<Record<Pile, Item[] | null>>({ screenshots: null, videos: null, copies: null }), [looking, setLooking] = useState<{ done: number; of: number } | null>(null), [cloud, setCloud] = useState(0);
  const [kept, setKept] = useState<Set<string>>(new Set()), [bagged, setBagged] = useState<Bagged[]>([]);
  const [deck, setDeck] = useState<{ pile: Pile; items: Item[] } | null>(null), [at, setAt] = useState(0), [steps, setSteps] = useState<Step[]>([]);
  const [asking, setAsking] = useState(false), [freed, setFreed] = useState({ bytes: 0, n: 0, sure: true }), [note, setNote] = useState(''), [gap, setGap] = useState({ y: 130, h: 260 });
  const bag = useRef<BagHandle>(null), alive = useRef(true), working = useRef(false), restored = useRef(false);

  const load = useCallback(async () => {
    try { const r = await library.load(); if (!alive.current) return; setPiles((p) => ({ ...p, screenshots: r.screenshots, videos: r.videos })); } catch { setPiles((p) => ({ ...p, screenshots: p.screenshots ?? [], videos: p.videos ?? [] })); setNote('I could not read your photos just now. Close the app and open it again.'); }
    setLooking({ done: 0, of: 0 }); let lastStep = 0;
    try { const c = await library.copies((done, of) => { if (Date.now() - lastStep > 200 || done === of) { lastStep = Date.now(); setLooking({ done, of }); } }, () => !alive.current); if (alive.current) { setPiles((p) => ({ ...p, copies: c.sets })); setCloud(c.cloud); } } catch { setPiles((p) => ({ ...p, copies: p.copies ?? [] })); }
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
  useEffect(() => { if (restored.current && !library.pretend) AsyncStorage.setItem('choices', JSON.stringify({ kept: [...kept], bagged })).catch(() => {}); }, [kept, bagged]);

  const inBag = useMemo(() => new Set(bagged.map((i) => i.id)), [bagged]);
  const left_ = useMemo(() => {                                    // What is still waiting in each pile.
    const free = (i: Item) => !kept.has(i.id) && !inBag.has(i.id);
    return { screenshots: piles.screenshots?.filter(free) ?? null, videos: piles.videos?.filter(free) ?? null,
      copies: piles.copies?.filter((i) => !kept.has('copies:' + i.id) && !inBag.has(i.id)).map((i) => ({ ...i, extras: i.extras!.filter((e) => !inBag.has(e.id)) })).filter((i) => i.extras!.length) ?? null };
  }, [piles, kept, inBag]);
  const bytes = sum(bagged), sure = bagged.every((i) => i.sure);

  const start = (pile: Pile) => { const l = left_[pile]; if (!l?.length) return; setDeck({ pile, items: l }); setAt(0); setSteps([]); setScreen('deck'); };
  const now = deck?.items[at];
  const decide = useCallback((dir: Dir) => {
    if (!deck || !now) return; const add = dir === 'bag' ? (now.extras ?? [now]).map((i) => ({ ...i, from: deck.pile })) : [];
    if (add.length) setBagged((b) => [...b.filter((i) => !add.some((a) => a.id === i.id)), ...add]); else setKept((k) => new Set(k).add((deck.pile === 'copies' ? 'copies:' : '') + now.id));
    setSteps((s) => [...s, { id: now.id, dir, added: add.map((a) => a.id) }]); setAt((a) => a + 1);
  }, [deck, now]);
  const undo = () => { const s = steps.at(-1); if (!s || !deck) return; buzz.tick(); if (s.dir === 'bag') setBagged((b) => b.filter((i) => !s.added.includes(i.id))); else setKept((k) => { const n = new Set(k); n.delete((deck.pile === 'copies' ? 'copies:' : '') + s.id); return n; }); setSteps((l) => l.slice(0, -1)); setAt((a) => a - 1); };
  const land = useCallback(() => { buzz.land(); bag.current?.hop(); }, []);

  const zipped = async () => {
    if (working.current) return; working.current = true; setAsking(true);
    const go = safeToRemove(bagged); let ok = false; try { ok = await library.remove(go); } catch { ok = false; }
    working.current = false; setAsking(false);
    if (!ok) { setNote('Nothing was deleted. Your bag is just as you left it.'); bag.current?.open(); return; }
    const gone = new Set(go.map((i) => i.id)); buzz.done(); setNote('');
    setFreed({ bytes: sum(go), n: go.length, sure: go.every((i) => i.sure) }); setScreen('done');
    setPiles((p) => ({ screenshots: p.screenshots?.filter((i) => !gone.has(i.id)) ?? null, videos: p.videos?.filter((i) => !gone.has(i.id)) ?? null, copies: p.copies?.filter((i) => !gone.has(i.id)).map((i) => ({ ...i, extras: i.extras!.filter((e) => !gone.has(e.id)) })).filter((i) => i.extras!.length) ?? null })); setBagged([]);
  };
  const home = () => { setNote(''); setScreen('home'); };
  useEffect(() => { const b = BackHandler.addEventListener('hardwareBackPress', () => { if (asking) return true; if (screen === 'deck' || screen === 'bag' || screen === 'done') { home(); return true; } return false; }); return () => b.remove(); }, [screen, asking]);

  /* Where the bag stands on each screen. */
  const low = inset.bottom + 12, top = inset.top + 8, small = H < 700, controls = 92, cardTop = top + 58, cardH = H - cardTop - controls - low - 20, cardW = w - 32;
  const spot: Spot = screen === 'deck' ? { x: W / 2, y: H - low - controls / 2 - 2, scale: 0.36 } : screen === 'bag' ? { x: W / 2, y: H - low - 54 - 14 - (small ? 130 : 158), scale: small ? 0.82 : 1 } : screen === 'done' ? { x: W / 2, y: H * 0.36, scale: small ? 0.9 : 1.05 } : screen === 'hello' ? { x: W / 2, y: H * 0.38, scale: small ? 0.9 : 1.1 } : { x: W / 2, y: gap.y + gap.h / 2, scale: Math.min(1.12, Math.max(0.5, (gap.h + 24) / 330)) };
  const look: Look = { items: Object.fromEntries(PILES.map((p) => [p.bag, screen !== 'done' && bagged.some((i) => i.from === p.key)])), bytes: screen === 'done' ? freed.bytes : bytes, mood: screen === 'done' ? 'happy' : bytes > 3e9 ? 'stuffed' : 'calm', zip: screen === 'bag' && bagged.length > 0 && !asking, ...(screen === 'done' ? { shut: true } : screen === 'bag' ? {} : { shut: false }) };

  const waiting = PILES.reduce((n, p) => n + (left_[p.key]?.reduce((a, i) => a + i.bytes * (i.extras?.length ?? 1), 0) ?? 0), 0);
  const col = { left, width: w, paddingHorizontal: 16 } as const, title = (s: string) => <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={[st.h1, { color: t.ink }]}>{s}</Text>, body = (s: string) => <Text maxFontSizeMultiplier={1.5} style={[st.p, { color: t.ink2 }]}>{s}</Text>;
  const show = { entering: FadeIn.duration(220), exiting: FadeOut.duration(120) };
  if (!screen) return <View style={{ flex: 1, backgroundColor: t.ground }} />;

  return <View style={{ flex: 1, backgroundColor: t.ground }}>
    <StatusBar style="auto" />

    {screen === 'home' && <Animated.View key="home" {...show} style={[StyleSheet.absoluteFill, col, { paddingTop: top, paddingBottom: low + (bagged.length ? 68 : 0) }]}>
      <View style={{ paddingHorizontal: 4 }}>{bagged.length ? <><Rolling bytes={bytes} h={58} about={!sure} />{body(`${sure ? '' : 'About that much '}in your bag`)}</> : <>{title(waiting ? `${size(waiting)} to go through` : 'Let’s make some room')}{body('Pick a pile. Left to bag it, right to keep it.')}</>}</View>
      <View style={{ flex: 1, minHeight: 120 }} onLayout={(e) => { const { y, height } = e.nativeEvent.layout; setGap({ y, h: height }); }} />
      <View style={[st.group, { backgroundColor: t.card }]}>{PILES.map((p, i) => { const l = left_[p.key], busy = l === null, n = l?.reduce((a, x) => a + (x.extras?.length ?? 1), 0) ?? 0, b = l?.reduce((a, x) => a + x.bytes * (x.extras?.length ?? 1), 0) ?? 0;
        return <Row key={p.key} line={i > 0} color={t} onPress={() => start(p.key)} disabled={!n} label={`${p.name}. ${busy ? 'Still looking' : n ? `${n} to look at` : p.none}`}>
          <Image source={p.art} style={{ width: 40, height: 50 }} contentFit="contain" />
          <View style={{ flex: 1 }}><Text maxFontSizeMultiplier={1.3} style={[st.rowA, { color: t.ink }]}>{p.name}</Text><Text maxFontSizeMultiplier={1.3} style={[st.rowB, { color: t.ink2 }]}>{busy ? (p.key === 'copies' && looking?.of ? `Checked ${looking.done.toLocaleString('en-GB')} of ${looking.of.toLocaleString('en-GB')}` : 'Looking') : n ? `${n.toLocaleString('en-GB')} to look at` : p.none}</Text></View>
          {busy ? <ActivityIndicator color={t.ink2} /> : n > 0 && <><Text maxFontSizeMultiplier={1.2} style={[st.rowA, st.tab, { color: t.ink }]}>{size(b)}</Text><CaretRight size={16} color={t.ink2} weight="bold" /></>}
        </Row>; })}</View>
      {access === 'some' && <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} style={{ paddingVertical: 12, paddingHorizontal: 4 }}><Text style={[st.small, { color: t.ink2 }]}>You shared only some photos with me. <Text style={{ color: t.ink, fontFamily: F.s }}>Change it in Settings</Text></Text></Pressable>}
      {cloud > 0 && <Text style={[st.small, { color: t.ink2, padding: 4, paddingTop: 12 }]}>{count(cloud, 'photo')} could not be compared because the full versions are in iCloud.</Text>}
      {!!note && <Text accessibilityLiveRegion="polite" style={[st.small, { color: t.ink, padding: 4, paddingTop: 12 }]}>{note}</Text>}
      {bagged.length > 0 && <View style={{ position: 'absolute', left: 16, right: 16, bottom: low }}><Button title={`Look in the bag (${bagged.length})`} onPress={() => { setNote(''); setScreen('bag'); }} /></View>}
    </Animated.View>}

    {screen === 'deck' && deck && <Animated.View key="deck" {...show} style={StyleSheet.absoluteFill}>
      <View style={[st.bar, col, { top }]}>
        <Press label="Close" onPress={home} style={[st.round, { backgroundColor: t.soft }]}><X size={20} color={t.ink} weight="bold" /></Press>
        <View style={{ flex: 1, alignItems: 'center' }}><Text maxFontSizeMultiplier={1.2} style={[st.rowA, { color: t.ink }]}>{PILES.find((p) => p.key === deck.pile)!.name}</Text><Text maxFontSizeMultiplier={1.2} style={[st.small, st.tab, { color: t.ink2 }]}>{Math.min(at + 1, deck.items.length).toLocaleString('en-GB')} of {deck.items.length.toLocaleString('en-GB')}</Text></View>
        <Press label="Undo the last swipe" disabled={!steps.length} onPress={undo} style={[st.round, { backgroundColor: t.soft }]}><ArrowCounterClockwise size={20} color={t.ink} weight="bold" /></Press>
      </View>
      {!now && <Animated.View entering={FadeIn.delay(260).duration(240)} style={[col, { position: 'absolute', top: cardTop, height: cardH, justifyContent: 'center', gap: 12, paddingHorizontal: 32 }]}>
        {title('That’s the whole pile')}{body(steps.some((s) => s.dir === 'bag') ? `You bagged ${count(steps.reduce((n, s) => n + s.added.length, 0), 'thing')} and kept ${steps.filter((s) => s.dir === 'keep').length}. Nothing is deleted until you zip the bag.` : 'You kept everything. I won’t ask about these again.')}
        <View style={{ height: 8 }} />{bagged.length > 0 && <Button title="Look in the bag" onPress={() => setScreen('bag')} />}<Button title="Pick another pile" quiet={bagged.length > 0} onPress={home} />
      </Animated.View>}
      <View pointerEvents={now ? 'box-none' : 'none'} style={{ position: 'absolute', left: left + 16, top: cardTop, width: cardW, height: cardH }}>
        {deck.items.slice(Math.max(0, at - 3), at + 3).map((i, k) => { const index = Math.max(0, at - 3) + k; return <Card key={i.id} item={i} pos={index - at} gone={steps[index]?.dir} w={cardW} h={cardH} drop={cardH / 2 + controls / 2 + 6} onDecide={decide} onLand={land} />; }).reverse()}
      </View>
      {now && <View style={[st.bar, col, { bottom: low, height: controls, justifyContent: 'space-between' }]} pointerEvents="box-none">
        <Press label="Put in the bag" onPress={() => decide('bag')} style={[st.pill, { backgroundColor: t.btn }]}><Tote size={22} color={t.btnInk} weight="fill" /><Text maxFontSizeMultiplier={1.1} style={[st.pillText, { color: t.btnInk }]}>Bag it</Text></Press>
        <Press label="Keep" onPress={() => decide('keep')} style={[st.pill, { backgroundColor: t.card }]}><Check size={22} color={t.ink} weight="bold" /><Text maxFontSizeMultiplier={1.1} style={[st.pillText, { color: t.ink }]}>Keep</Text></Press>
      </View>}
    </Animated.View>}

    {screen === 'bag' && <Animated.View key="bag" {...show} style={[StyleSheet.absoluteFill, col, { paddingTop: top }]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 4 }}><View style={{ flex: 1 }}>{bagged.length ? <Rolling bytes={bytes} h={48} about={!sure} /> : title('Your bag is empty')}{body(note || (bagged.length ? `${sure ? '' : 'Roughly, for '}${count(bagged.length, 'thing')}. Tap one to take it out, then pull the zip.` : 'Swipe something left and it lands in here.'))}</View><Press label="Close" onPress={home} style={[st.round, { backgroundColor: t.soft }]}><X size={20} color={t.ink} weight="bold" /></Press></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -16, marginTop: 18 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {bagged.slice(0, 150).map((i) => <Press key={i.id} label={`Take out ${i.label}, ${size(i.bytes)}`} onPress={() => { buzz.tick(); setBagged((b) => b.filter((x) => x.id !== i.id)); }} style={[st.thumb, { width: small ? 88 : 104, height: small ? 112 : 138, backgroundColor: t.photo }]}><Image source={i.uri} style={StyleSheet.absoluteFill} contentFit="contain" recyclingKey={i.id} />{i.kind === 'video' && <View style={st.time}><Text allowFontScaling={false} style={st.timeText}>{clock(i.seconds)}</Text></View>}<View style={st.out}><X size={12} color="#15171C" weight="bold" /></View></Press>)}
      </ScrollView>
      {bagged.length > 0 && !library.pretend && <Text style={[st.small, { color: t.ink2, paddingHorizontal: 4, paddingTop: 10 }]}>{Platform.OS === 'ios' ? 'If iCloud Photos is on, they leave your other devices too.' : 'On Android these are deleted for good.'}</Text>}
      {bagged.length > 150 && <Text style={[st.small, { color: t.ink2, padding: 4 }]}>and {(bagged.length - 150).toLocaleString('en-GB')} more</Text>}
    </Animated.View>}

    {screen === 'done' && <Animated.View key="done" {...show} style={[StyleSheet.absoluteFill, col, { justifyContent: 'flex-end', paddingBottom: low, gap: 10 }]}>
      <View style={{ paddingHorizontal: 4, gap: 6, paddingBottom: 18 }}><Rolling bytes={freed.bytes} h={58} about={!freed.sure} />{title('Zipped up')}{body(`${count(freed.n, 'thing')} ${Platform.OS === 'android' ? 'deleted. That space is yours again.' : 'moved to Recently Deleted, where they wait about 30 days in case you change your mind. For the space right now, empty it in Photos.'}`)}</View>
      <Button title="Done" onPress={home} />
    </Animated.View>}

    {screen === 'hello' && <Animated.View key="hello" {...show} style={[StyleSheet.absoluteFill, col, { justifyContent: 'flex-end', paddingBottom: low, gap: 10 }]}>
      <View style={{ paddingHorizontal: 4, gap: 8, paddingBottom: 18 }}>{title('Let’s lighten your phone')}{body(access === 'no' ? 'I need to see your photos to help. Open Settings, tap Photos, and choose Full Access.' : 'Swipe through old screenshots, videos and copies. Your photos stay on your phone, and nothing goes until you say so.')}</View>
      <Button title={access === 'no' ? 'Open Settings' : 'Show me my photos'} onPress={async () => { if (access === 'no') { Linking.openSettings(); return; } const a = await library.ask().catch(() => 'no' as Access); setAccess(a); if (a === 'all' || a === 'some') { setScreen('home'); load(); } }} />
      {library.pretend && <Text style={[st.small, { color: t.ink2, textAlign: 'center' }]}>This web version uses pretend photos.</Text>}
    </Animated.View>}

    <Bag ref={bag} spot={spot} look={look} onZipped={zipped} />
    {screen === 'bag' && bagged.length > 0 && <Animated.View {...show} style={{ position: 'absolute', left: left + 16, width: w - 32, bottom: low }}><Button title={asking ? 'Waiting for your answer' : 'Zip it for me'} disabled={asking} onPress={() => { setNote(''); bag.current?.close(); }} /></Animated.View>}
  </View>;
}
function Row({ children, onPress, disabled, line, color, label }: any) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [st.row, line && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line }, pressed && { backgroundColor: color.soft }]}>{children}</Pressable>;
}
const st = StyleSheet.create({
  h1: { fontFamily: F.s, fontSize: 31, lineHeight: 36, letterSpacing: -0.8 }, p: { fontFamily: F.r, fontSize: 16.5, lineHeight: 23, marginTop: 4 }, small: { fontFamily: F.r, fontSize: 14, lineHeight: 20 }, tab: { fontVariant: ['tabular-nums'] },
  group: { borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden' }, row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 74, paddingHorizontal: 16, paddingVertical: 10 }, rowA: { fontFamily: F.s, fontSize: 17, letterSpacing: -0.2 }, rowB: { fontFamily: F.r, fontSize: 14.5, marginTop: 1 },
  bar: { position: 'absolute', flexDirection: 'row', alignItems: 'center' }, round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  pill: { height: 58, minWidth: 116, borderRadius: 29, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, pillText: { fontFamily: F.s, fontSize: 16.5 },
  thumb: { borderRadius: 18, borderCurve: 'continuous', overflow: 'hidden' }, out: { position: 'absolute', right: 7, top: 7, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }, time: { position: 'absolute', left: 7, bottom: 7, paddingHorizontal: 7, height: 21, borderRadius: 11, backgroundColor: 'rgba(11,12,16,0.7)', justifyContent: 'center' }, timeText: { color: '#fff', fontFamily: F.m, fontSize: 12 },
});

export default function App() {
  const [fonts, failed] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold });
  if (!fonts && !failed) return null;
  return <GestureHandlerRootView style={{ flex: 1 }}><SafeAreaProvider><Offload /></SafeAreaProvider></GestureHandlerRootView>;
}
