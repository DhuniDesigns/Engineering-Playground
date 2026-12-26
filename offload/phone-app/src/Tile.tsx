import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Check } from 'phosphor-react-native/src/icons/Check';
import { X } from 'phosphor-react-native/src/icons/X';
import { F, clock, size, useTheme } from './theme';
import type { Item } from './types';

/** Files have no picture, so the page says what kind it is. */
export function FileFace({ name, big }: { name: string; big?: boolean }) {
  const t = useTheme(), kind = (/\.([a-z0-9]{1,5})$/i.exec(name)?.[1] ?? 'file').toUpperCase();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: big ? 24 : 6 }}><View style={{ width: big ? 132 : 46, height: big ? 168 : 58, borderRadius: big ? 18 : 9, borderCurve: 'continuous', borderTopRightRadius: big ? 52 : 20, backgroundColor: '#22A565', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: big ? 20 : 8 }}><Text allowFontScaling={false} style={{ fontFamily: F.s, color: '#fff', fontSize: big ? 26 : 11 }}>{kind}</Text></View>{!big && <Text numberOfLines={2} maxFontSizeMultiplier={1.1} style={{ fontFamily: F.m, fontSize: 11, lineHeight: 14, color: t.ink2, textAlign: 'center', marginTop: 5 }}>{name}</Text>}</View>;
}
type P = { item: Item; w: number; h: number; on?: boolean; out?: boolean; onPress: (i: Item) => void; onHold?: (i: Item) => void };
export const Tile = memo(function Tile({ item, w, h, on, out, onPress, onHold }: P) {
  const t = useTheme();
  return <Pressable accessibilityRole={out ? 'button' : 'checkbox'} accessibilityState={out ? undefined : { checked: !!on }} accessibilityLabel={`${out ? 'Take out ' : ''}${item.label}, ${size(item.bytes)}`} accessibilityHint={onHold ? 'Hold to see it large' : undefined} onPress={() => onPress(item)} onLongPress={onHold && (() => onHold(item))} delayLongPress={260} style={({ pressed }) => [{ width: w, height: h, borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: t.photo }, pressed && { opacity: 0.75 }]}>
    <View pointerEvents="none" style={{ flex: 1, padding: on ? 8 : 0 }}>{item.uri ? <Image source={item.uri} style={{ flex: 1, borderRadius: on ? 9 : 0 }} contentFit="contain" recyclingKey={item.id} /> : <FileFace name={item.label} />}</View>
    {on && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: 3, borderColor: '#2563EB', borderRadius: 16, borderCurve: 'continuous' }]} />}
    {item.kind === 'video' && <View pointerEvents="none" style={st.time}><Text allowFontScaling={false} style={st.timeText}>{clock(item.seconds)}</Text></View>}
    {(on || out) && <View pointerEvents="none" style={[st.mark, { backgroundColor: on ? '#2563EB' : '#fff' }]}>{on ? <Check size={13} color="#fff" weight="bold" /> : <X size={12} color="#15171C" weight="bold" />}</View>}
  </Pressable>;
});
const st = StyleSheet.create({ mark: { position: 'absolute', right: 7, top: 7, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, time: { position: 'absolute', left: 7, bottom: 7, paddingHorizontal: 7, height: 21, borderRadius: 11, backgroundColor: 'rgba(11,12,16,0.7)', justifyContent: 'center' }, timeText: { color: '#fff', fontFamily: F.m, fontSize: 12 } });
