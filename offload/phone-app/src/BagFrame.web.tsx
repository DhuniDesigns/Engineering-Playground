import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import html from './bagHtml';
export type BagRef = { run(js: string): void };
export const BagFrame = forwardRef<BagRef, { onSay: (m: string) => void }>(function BagFrame({ onSay }, ref) {
  const f = useRef<any>(null), say = useRef(onSay); say.current = onSay;
  useEffect(() => { const h = (e: MessageEvent) => { if (e.source === f.current?.contentWindow && e.data?.bag) say.current(e.data.bag); }; window.addEventListener('message', h); return () => window.removeEventListener('message', h); }, []);
  useImperativeHandle(ref, () => ({ run: (js) => { try { f.current?.contentWindow.eval(js); } catch { /* not ready yet */ } } }));
  return createElement('iframe', { ref: f, srcDoc: html, title: 'The bag', 'aria-hidden': true, tabIndex: -1, allowTransparency: true, style: { width: '100%', height: '100%', border: 0, background: 'transparent', colorScheme: 'light dark' } });
});
