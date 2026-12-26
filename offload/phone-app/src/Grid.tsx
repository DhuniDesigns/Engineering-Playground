import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { byMonth, type GridRow } from './rules';
import { F, count, size, useTheme } from './theme';
import { FileFace, Tile } from './Tile';
import type { Item } from './types';
import { buzz } from './ui';

const GAP = 6;
/** Pick many at once, a month at a time if you like. Hold one to see it large. */
export function Grid({ items, width, top, bottom, picked, onPicked, heavy }: { items: Item[]; width: number; top: number; bottom: number; picked: Set<string>; onPicked: (f: (s: Set<string>) => Set<string>) => void; heavy?: boolean }) {
  const t = useTheme(), w = (width - GAP * 2) / 3, h = w * 1.3, rows = useMemo(() => byMonth(items, 3, heavy ? 'Biggest first' : undefined), [items, heavy]), [peek, setPeek] = useState<Item | null>(null);
  const tap = useCallback((i: Item) => { buzz.tick(); onPicked((s) => { const n = new Set(s); if (!n.delete(i.id)) n.add(i.id); return n; }); }, [onPicked]);
  const month = (r: Extract<GridRow, { month: string }>) => { const all = r.ids.every((i) => picked.has(i)); return <View style={st.month}><Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={[st.name, { color: t.ink }]}>{r.month}</Text><Pressable accessibilityRole="button" accessibilityLabel={`${all ? 'Unpick' : 'Pick'} all ${count(r.ids.length, 'thing')} under ${r.month}`} hitSlop={12} onPress={() => { buzz.land(); onPicked((s) => { const n = new Set(s); for (const i of r.ids) if (all) n.delete(i); else n.add(i); return n; }); }}><Text maxFontSizeMultiplier={1.3} style={[st.all, { color: t.ink2 }]}>{all ? 'Unpick all' : `Pick all ${r.ids.length.toLocaleString('en-GB')}`}</Text></Pressable></View>; };
  return <>
    <FlatList data={rows} keyExtractor={(r) => r.key} extraData={picked} showsVerticalScrollIndicator={false} initialNumToRender={9} windowSize={7} removeClippedSubviews contentContainerStyle={{ paddingTop: top, paddingBottom: bottom, width, alignSelf: 'center' }}
      renderItem={({ item: r }) => ('month' in r ? month(r) : <View style={{ flexDirection: 'row', gap: GAP, marginBottom: GAP }}>{r.items.map((i) => <Tile key={i.id} item={i} w={w} h={h} on={picked.has(i.id)} onPress={tap} onHold={setPeek} />)}</View>)} />
    {peek && <Animated.View entering={FadeIn.duration(140)} exiting={FadeOut.duration(100)} style={[StyleSheet.absoluteFill, { backgroundColor: t.scrim, zIndex: 40 }]}><Pressable accessibilityRole="button" accessibilityLabel="Close the large picture" onPress={() => setPeek(null)} style={{ flex: 1, padding: 20, paddingTop: top, paddingBottom: bottom }}>{peek.uri ? <Image source={peek.uri} style={{ flex: 1 }} contentFit="contain" /> : <FileFace name={peek.label} big />}<Text style={[st.all, { color: t.ink, textAlign: 'center', paddingTop: 14 }]}>{peek.label}, {size(peek.bytes)}</Text></Pressable></Animated.View>}
  </>;
}
const st = StyleSheet.create({ month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 48, paddingTop: 6 }, name: { fontFamily: F.s, fontSize: 17, letterSpacing: -0.2 }, all: { fontFamily: F.m, fontSize: 15 } });
