import { useColorScheme } from 'react-native';
import { Easing } from 'react-native-reanimated';

const light = { ground: '#F4F4F6', card: '#FFFFFF', photo: '#E6E7EC', ink: '#15171C', ink2: '#5B6070', line: 'rgba(20,24,40,0.09)', soft: 'rgba(20,24,40,0.07)', btn: '#15171C', btnInk: '#FFFFFF', scrim: 'rgba(244,244,246,0.94)' };
const dark: typeof light = { ground: '#0B0C10', card: '#17191F', photo: '#20232B', ink: '#F2F3F6', ink2: '#A4A9B7', line: 'rgba(255,255,255,0.1)', soft: 'rgba(255,255,255,0.09)', btn: '#F2F3F6', btnInk: '#15171C', scrim: 'rgba(11,12,16,0.94)' };
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
export type Theme = typeof light;

export const F = { r: 'Geist_400Regular', m: 'Geist_500Medium', s: 'Geist_600SemiBold' };
export const SNAP = { duration: 400, dampingRatio: 0.8 } as const;
export const SETTLE = { duration: 420, dampingRatio: 1 } as const;
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

export const human = (b: number): [string, string] => { const u = ['KB', 'MB', 'GB', 'TB']; let v = b / 1000, i = 0; while (v >= 999.5 && i < 3) { v /= 1000; i++; } return [v >= 100 || i < 1 ? String(Math.round(v)) : v.toFixed(1), u[i]]; };
export const size = (b: number) => human(b).join(' ');
export const count = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;
export const day = (t: number | null) => (t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No date');
export const clock = (s: number) => { const t = Math.round(s), m = Math.floor(t / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : `${m}:${String(t % 60).padStart(2, '0')}`; };
