import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useAnimatedReaction, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { BagFrame, type BagRef } from './BagFrame';
import { scheduleOnRN } from 'react-native-worklets';
import { SETTLE } from './theme';
import { buzz } from './ui';

export const BAG = 330;
export type Spot = { x: number; y: number; scale: number };
export type Look = { items: Record<string, boolean>; bytes: number; mood: 'calm' | 'happy' | 'stuffed' | 'look'; zip: boolean; shut?: boolean; empty?: boolean };
export type BagHandle = { hop(): void; close(): void; open(): void; eyes(x: number, y: number): void };

/** One bag for the whole app. It moves between screens instead of being drawn again on each. */
export const Bag = forwardRef<BagHandle, { spot: Spot; look: Look; near: SharedValue<number>; scroll: SharedValue<number>; onZipped: () => void; onTap: () => void }>(function Bag({ spot, look, near, scroll, onZipped, onTap }, ref) {
  const web = useRef<BagRef>(null), ready = useRef(false), last = useRef(look), still = useReducedMotion(); last.current = look;
  const x = useSharedValue(spot.x), y = useSharedValue(spot.y), s = useSharedValue(spot.scale);
  const send = useCallback((more = {}) => { if (ready.current) web.current?.run(`go(${JSON.stringify({ ...last.current, ...more })})`); }, []);
  useEffect(() => { const go = (v: typeof x, to: number) => v.set(still ? to : withSpring(to, SETTLE)); go(x, spot.x); go(y, spot.y); go(s, spot.scale); }, [spot.x, spot.y, spot.scale, still, x, y, s]);
  const key = JSON.stringify(look); useEffect(() => { send(); }, [key, send]);
  useImperativeHandle(ref, () => ({ hop: () => send({ hop: true }), close: () => send({ close: true }), open: () => send({ shut: false }), eyes: (a, b) => ready.current && web.current?.run(`eyes(${a},${b})`) }), [send]);
  /* As a card comes close the bag leans up to meet it, and watches it come. */
  const watch = (up: boolean) => { if (ready.current) web.current?.run(`eyes(0,${up ? -1 : 0})`); };
  useAnimatedReaction(() => near.get() > 0.18, (up, was) => { if (was !== null && up !== was) scheduleOnRN(watch, up); });
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() - BAG / 2 }, { translateY: y.get() - BAG / 2 - scroll.get() - near.get() * 9 }, { scale: s.get() * (1 + near.get() * 0.24) }] }));
  return <Animated.View style={[st.bag, a]} pointerEvents="auto"><BagFrame ref={web} onSay={(m) => { if (m === 'ready') { ready.current = true; send(); } else if (m === 'tick') buzz.tick(); else if (m === 'zipped') onZipped(); else if (m === 'touch') buzz.tick(); else if (m === 'giggle') buzz.done(); else if (m === 'tap') onTap(); }} /></Animated.View>;
});
const st = StyleSheet.create({ bag: { position: 'absolute', left: 0, top: 0, width: BAG, height: BAG } });
