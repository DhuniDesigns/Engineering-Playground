import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { EASE_OUT, F, human, useTheme } from './theme';

export const buzz = {
  tick: () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); },
  land: () => { if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); },
  done: () => { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); },
};

/** Answers the moment it is touched, and commits when the finger lifts. */
export function Press({ children, onPress, label, style, disabled, hint }: { children: ReactNode; onPress: () => void; label?: string; hint?: string; style?: StyleProp<ViewStyle>; disabled?: boolean }) {
  const s = useSharedValue(1), a = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  const to = (v: number) => s.set(withTiming(v, { duration: 120, easing: EASE_OUT }));
  return <Animated.View style={[a, disabled && { opacity: 0.4 }]}><Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled }} disabled={disabled} hitSlop={6} pressRetentionOffset={20} onPressIn={() => to(0.97)} onPressOut={() => to(1)} onPress={onPress} style={style}>{children}</Pressable></Animated.View>;
}
export function Button({ title, onPress, quiet, disabled }: { title: string; onPress: () => void; quiet?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return <Press onPress={onPress} disabled={disabled} label={title} style={[st.btn, { backgroundColor: quiet ? t.soft : t.btn }]}><Text maxFontSizeMultiplier={1.4} style={[st.btnText, { color: quiet ? t.ink : t.btnInk }]}>{title}</Text></Press>;
}

function Digit({ n, h }: { n: number; h: number }) {
  const y = useSharedValue(-n * h); useEffect(() => { y.set(withTiming(-n * h, { duration: 420, easing: EASE_OUT })); }, [n, h, y]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] })), t = useTheme();
  return <View style={{ height: h, overflow: 'hidden' }}><Animated.View style={a}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <Text key={d} allowFontScaling={false} style={{ height: h, lineHeight: h, fontSize: h * 0.86, fontFamily: F.s, letterSpacing: -h * 0.03, color: t.ink, textAlign: 'center', width: h * 0.55 }}>{d}</Text>)}</Animated.View></View>;
}
/** A size whose digits roll. The box never changes width while they do. */
export function Rolling({ bytes, h = 56, about }: { bytes: number; h?: number; about?: boolean }) {
  const [n, u] = human(bytes), t = useTheme(), big = { fontFamily: F.s, color: t.ink, fontSize: h * 0.86, lineHeight: h } as const;
  return <View accessible accessibilityLabel={`${about ? 'About ' : ''}${n} ${u}`} style={{ flexDirection: 'row', alignItems: 'flex-end', marginLeft: -h * 0.07 }}>
    {[...n].map((c, i) => (/\d/.test(c) ? <Digit key={`${n.length}-${i}`} n={+c} h={h} /> : <Text key={i} allowFontScaling={false} style={big}>{c}</Text>))}
    <Text allowFontScaling={false} style={{ fontFamily: F.m, color: t.ink2, fontSize: h * 0.4, lineHeight: h * 0.72, marginLeft: h * 0.1 }}>{u}</Text>
  </View>;
}
const st = StyleSheet.create({ btn: { height: 54, borderRadius: 27, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' }, btnText: { fontFamily: F.s, fontSize: 16.5, letterSpacing: -0.1 } });
