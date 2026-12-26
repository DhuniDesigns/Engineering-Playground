import { forwardRef, useImperativeHandle, useRef } from 'react';
import { WebView as Web } from 'react-native-webview';
import html from './bagHtml';
const WebView = Web as any;              // The package's own types reject every prop with React 19.3.
export type BagRef = { run(js: string): void };
export const BagFrame = forwardRef<BagRef, { onSay: (m: string) => void }>(function BagFrame({ onSay }, ref) {
  const w = useRef<any>(null);
  useImperativeHandle(ref, () => ({ run: (js) => w.current?.injectJavaScript(js + ';true;') }));
  return <WebView ref={w} source={{ html, baseUrl: 'https://offload.local/' }} originWhitelist={['https://offload.local', 'about:*']} onShouldStartLoadWithRequest={(r: any) => r.url.startsWith('https://offload.local') || r.url.startsWith('about:')} onMessage={(e: any) => onSay(e.nativeEvent.data)} onContentProcessDidTerminate={() => w.current?.reload()}
    style={{ flex: 1, backgroundColor: 'transparent' }} containerStyle={{ backgroundColor: 'transparent' }} scrollEnabled={false} bounces={false} overScrollMode="never" setSupportMultipleWindows={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" androidLayerType="hardware" />;
});
