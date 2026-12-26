import { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { VideoView, useVideoPlayer } from 'expo-video';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Cloud } from 'phosphor-react-native/src/icons/Cloud';
import { Play } from 'phosphor-react-native/src/icons/Play';
import { library } from './library';
import { EASE_OUT, F, SNAP, clock, count, day, size, useTheme } from './theme';
import type { Item } from './types';
import { FileFace } from './Tile';
import { buzz } from './ui';

export type Dir = 'bag' | 'keep';
type P = { item: Item; pos: number; gone?: Dir; w: number; h: number; drop: number; near: SharedValue<number>; onDecide: (d: Dir) => void; onLand: () => void };

function Film({ source, onStop }: { source: any; onStop: () => void }) {
  const p = useVideoPlayer(source, (v) => { v.loop = true; if (Platform.OS === 'web') v.muted = true; v.play(); });
  return <Pressable accessibilityLabel="Stop the video" onPress={onStop} style={StyleSheet.absoluteFill}><VideoView player={p} style={StyleSheet.absoluteFill} contentFit="contain" nativeControls={false} /></Pressable>;
}

export const Card = memo(function Card({ item, pos, gone, w, h, drop, near, onDecide, onLand }: P) {
  const t = useTheme(), still = useReducedMotion(), front = pos === 0;
  const x = useSharedValue(0), y = useSharedValue(0), depth = useSharedValue(pos), away = useSharedValue(0), sent = useSharedValue(0), grabX = useSharedValue(0), grabY = useSharedValue(0);
  const [film, setFilm] = useState<any>(null), [fetching, setFetching] = useState(false);
  const far = w * 1.5;

  /* Off it goes. Left falls into the bag and shrinks on the way; right slides off the side. */
  const leave = (d: Dir, vx: number) => {
    'worklet'; sent.set(d === 'bag' ? -1 : 1); near.set(withSpring(0, { duration: 700, dampingRatio: 0.6 }));
    if (still) { away.set(withTiming(1, { duration: 160 }, (ok) => { if (ok && d === 'bag') scheduleOnRN(onLand); })); return; }
    if (d === 'keep') { x.set(withSpring(far, { duration: 420, dampingRatio: 1, velocity: vx, overshootClamping: true })); return; }
    away.set(withTiming(1, { duration: 400, easing: EASE_OUT }));
    x.set(withTiming(0, { duration: 400, easing: EASE_OUT })); y.set(withTiming(drop, { duration: 400, easing: EASE_OUT }, (ok) => { if (ok) scheduleOnRN(onLand); }));
  };
  useEffect(() => {
    if (pos >= 0) { depth.set(withSpring(pos, SNAP)); if (sent.get() !== 0) { sent.set(0); away.set(withSpring(0, SNAP)); x.set(withSpring(0, SNAP)); y.set(withSpring(0, SNAP)); } }
    else { setFilm(null); if (gone && sent.get() === 0) leave(gone, 0); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, gone]);
  useAnimatedReaction(() => (sent.get() !== 0 ? 0 : x.get() < -w * 0.26 || y.get() > h * 0.2 ? -1 : x.get() > w * 0.26 ? 1 : 0), (n, was) => { if (was !== null && n !== was && n !== 0) scheduleOnRN(buzz.tick); });

  const pan = Gesture.Pan().enabled(front).activeOffsetX([-8, 8]).activeOffsetY([-12, 12])
    .onStart(() => { grabX.set(x.get()); grabY.set(y.get()); })
    .onUpdate((e) => { x.set(grabX.get() + e.translationX); const dy = grabY.get() + e.translationY; y.set(dy < 0 ? dy * 0.25 : dy); near.set(Math.min(1, Math.max(0, Math.max(-x.get() / (w * 0.4), y.get() / (h * 0.3))))); })
    .onEnd((e) => {
      const to = x.get() + e.velocityX * 0.12;                         // Distance or speed: a quick short flick counts.
      const down = y.get() + e.velocityY * 0.12;
      if (down > h * 0.26 && down > Math.abs(to) * 0.9) { leave('bag', 0); scheduleOnRN(onDecide, 'bag'); }     // Straight down into the bag.
      else if (Math.abs(to) > w * 0.34 && Math.sign(to) === Math.sign(x.get())) { const d: Dir = to < 0 ? 'bag' : 'keep'; leave(d, e.velocityX); scheduleOnRN(onDecide, d); }
      else { near.set(withSpring(0, SNAP)); x.set(withSpring(0, { ...SNAP, velocity: e.velocityX })); y.set(withSpring(0, { ...SNAP, velocity: e.velocityY })); }
    });

  const body = useAnimatedStyle(() => {
    const d = Math.max(0, depth.get()), a = away.get();
    return { opacity: still && a > 0 ? 1 - a : interpolate(a, [0, 0.72, 1], [1, 1, 0]) * interpolate(d, [0, 2, 3], [1, 1, 0], 'clamp'),
      transform: [{ translateX: x.get() }, { translateY: y.get() + d * 24 }, { rotate: `${(x.get() / w) * 9 * (1 - a) - (still ? 0 : a * 16)}deg` }, { scale: (1 - d * 0.045) * (still ? 1 : 1 - a * 0.88) }] };
  });
  const bagMark = useAnimatedStyle(() => ({ opacity: sent.get() < 0 ? 1 - away.get() : Math.max(interpolate(x.get(), [-w * 0.26, -w * 0.06], [1, 0], 'clamp'), interpolate(y.get(), [h * 0.06, h * 0.2], [0, 1], 'clamp')) })), keepMark = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [w * 0.06, w * 0.26], [0, 1], 'clamp') * interpolate(y.get(), [h * 0.1, h * 0.2], [1, 0], 'clamp') }));
  const shade = useAnimatedStyle(() => ({ opacity: interpolate(Math.max(0, depth.get()), [0, 1, 2], [0, 0.05, 0.1], 'clamp') }));

  const n = item.extras?.length ?? 0, play = async () => { if (item.kind !== 'video' || !front) return; setFetching(true); try { setFilm(await library.play(item)); } catch { /* leave the picture up */ } setFetching(false); };
  return <GestureDetector gesture={pan}><Animated.View pointerEvents={front ? 'auto' : 'none'} style={[st.card, { width: w, height: h, backgroundColor: t.card, zIndex: 10 - pos }, body]} accessible={front} accessibilityElementsHidden={!front} importantForAccessibility={front ? 'yes' : 'no-hide-descendants'}
    accessibilityLabel={`${item.label}, ${day(item.time)}, ${item.sure ? '' : 'about '}${size(item.bytes)}${n ? `, ${count(n, 'exact copy', 'exact copies')}` : ''}`} accessibilityActions={[{ name: 'bag', label: 'Put in the bag' }, { name: 'keep', label: 'Keep' }]} onAccessibilityAction={(e) => onDecide(e.nativeEvent.actionName as Dir)}>
    <Pressable onPress={play} disabled={item.kind !== 'video'} accessible={false} style={[st.photo, { backgroundColor: t.photo }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>{n > 0 && <View style={[StyleSheet.absoluteFill, { transform: [{ rotate: '-7deg' }, { scale: 0.84 }], opacity: 0.45 }]}><Image source={item.uri} style={{ flex: 1 }} contentFit="contain" /></View>}
      <View style={[StyleSheet.absoluteFill, n > 0 && { transform: [{ rotate: '3deg' }, { scale: 0.88 }] }]}>{item.uri ? <Image source={item.uri} style={{ flex: 1 }} contentFit="contain" recyclingKey={item.id} /> : <FileFace name={item.label} big />}</View></View>
      {film && front ? <Film source={film} onStop={() => setFilm(null)} /> : item.kind === 'video' && <View pointerEvents="none" style={st.play}>{fetching ? <ActivityIndicator color="#fff" /> : <Play size={26} color="#fff" weight="fill" />}</View>}
      <Animated.View pointerEvents="none" style={[st.mark, { right: 16, backgroundColor: '#15171C' }, bagMark]}><Text style={[st.markText, { color: '#fff' }]}>{n ? `Bag ${n === 1 ? 'the copy' : n + ' copies'}` : 'Bag it'}</Text></Animated.View>
      <Animated.View pointerEvents="none" style={[st.mark, { left: 16, backgroundColor: '#fff' }, keepMark]}><Text style={[st.markText, { color: '#15171C' }]}>{n ? 'Keep them all' : 'Keep'}</Text></Animated.View>
    </Pressable>
    {item.moment && <View pointerEvents="none" style={st.mates}>{item.moment.mates.slice(0, 6).map((m) => <Image key={m.id} source={m.uri} contentFit="cover" style={[st.mate, m.id === item.id && st.mateOn]} />)}</View>}
    <View style={st.cap}><View style={{ flex: 1 }}><Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[st.capA, { color: t.ink }]}>{n ? count(n, 'exact copy', 'exact copies') : item.moment ? `Shot ${item.moment.n + 1} of ${item.moment.mates.length}` : item.label}{item.kind === 'video' && !n ? `, ${clock(item.seconds)}` : ''}</Text><Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[st.capB, { color: t.ink2 }]}>{n ? `The one from ${day(item.time)} stays` : item.moment ? `Same moment, ${day(item.time)}` : day(item.time)}</Text></View>
      {!item.sure && <Cloud size={17} color={t.ink2} style={{ marginRight: 5 }} />}<Text maxFontSizeMultiplier={1.3} style={[st.capA, st.tab, { color: t.ink }]}>{item.sure ? '' : 'about '}{size(item.bytes * (n || 1))}</Text></View>
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#0b0c10' }, shade]} />
  </Animated.View></GestureDetector>;
});
const st = StyleSheet.create({
  card: { position: 'absolute', borderRadius: 30, borderCurve: 'continuous', overflow: 'hidden', boxShadow: '0 1px 2px rgba(20,24,40,0.06), 0 18px 36px -18px rgba(30,45,90,0.35)' },
  photo: { flex: 1, margin: 8, borderRadius: 23, borderCurve: 'continuous', overflow: 'hidden' },
  cap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 5, paddingBottom: 15, gap: 0 }, capA: { fontFamily: F.s, fontSize: 16, letterSpacing: -0.1 }, capB: { fontFamily: F.r, fontSize: 14, marginTop: 1 }, tab: { fontVariant: ['tabular-nums'] },
  mark: { position: 'absolute', top: 16, height: 42, borderRadius: 21, paddingHorizontal: 18, justifyContent: 'center' }, markText: { fontFamily: F.s, fontSize: 17 },
  mates: { flexDirection: 'row', gap: 6, paddingHorizontal: 18, paddingTop: 2 }, mate: { width: 44, height: 44, borderRadius: 12, borderCurve: 'continuous', borderWidth: 2, borderColor: 'transparent', opacity: 0.55 }, mateOn: { borderColor: '#2563EB', opacity: 1 },
  play: { position: 'absolute', left: '50%', top: '50%', width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: 32, backgroundColor: 'rgba(11,12,16,0.62)', alignItems: 'center', justifyContent: 'center', paddingLeft: 3 },
});
