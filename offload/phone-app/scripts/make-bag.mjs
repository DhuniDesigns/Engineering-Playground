// The bag is the same one the Mac app uses. This copies it into the phone app: node scripts/make-bag.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), up = path.join(here, '../..');
const page = fs.readFileSync(path.join(up, 'index.html'), 'utf8'), scene = fs.readFileSync(path.join(up, 'bag3d.js'), 'utf8').replace(/<\/script/g, '<\\/script');
const cut = (a, b) => { const i = page.indexOf(a), j = page.indexOf(b, i); if (i < 0 || j < 0) throw new Error('The Mac page changed: ' + a); return page.slice(i, j); };
const bag = cut('/* ---------- the bag: 3D', '/* ---------- pretend Mac').replace(/<\/script/g, '<\\/script');
const html = `<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>
:root{color-scheme:light dark}html,body{margin:0;height:100%;overflow:hidden;background:transparent;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:none}
#bag{position:relative;width:100vw;height:100vh}canvas{position:absolute;inset:0;display:block;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%,#000 84%,transparent)}#bag>svg{position:absolute;inset:0;width:100%;height:100%}
.pull{position:absolute;left:0;top:0;border-radius:22px;touch-action:none;outline:none}.flat .pull{width:66px;height:46px;margin:-23px 0 0 -33px;background:#ffffffcc;box-shadow:0 4px 12px #0003}.pull svg{display:none}.pull[aria-disabled=true]{pointer-events:none}
</style><div id="bag"></div><script>${scene}</script><script>
const $=(s,r=document)=>r.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)'),KEYS=Bag3D.KEYS,S={settings:{sound:false}};
const say=(m)=>window.ReactNativeWebView?window.ReactNativeWebView.postMessage(m):parent.postMessage({bag:m},'*');
${bag}
const full=(b)=>.16+.84*(1-Math.exp(-b/1.6e9));
let bag;try{bag=new Bag($('#bag'),{zip:true});bag.onclose=()=>say('zipped');
let teeth=0;const draw=bag.draw.bind(bag);bag.draw=()=>{draw();const n=Math.round(clamp01(bag.get('zip'))*12);if(n!==teeth){teeth=n;say('tick')}};
window.go=(s)=>{S.settings.sound=!!s.sound;if(s.shut===false&&bag.v.zip.to===1)bag.set('zip',0,undefined,.5,.9);if(s.shut)bag.set('zip',1);
if(s.empty){KEYS.forEach(k=>bag.set('i_'+k,0,0));bag.set('zip',0,undefined,.6,1)}else for(const k of KEYS)bag.put(k,!!(s.items&&s.items[k]));
bag.set('full',full(s.bytes||0));bag.face(s.mood||'calm');bag.ready(!!s.zip);if(s.hop&&!calm.matches){bag.v.hop.v-=190;bag.set('hop',0,undefined,.36,.5)}if(s.close)bag.close();if(s.swing)bag.swing(4)};
window.eyes=(x,y)=>bag.gaze(x,y);
/* Touching the bag. Tap: it opens. Rub it: it laughs. Drag: it turns with your finger and swings back when you let go. The zip keeps its own touch. */
const el=$('#bag'),turn=(yaw,pitch,go)=>{for(const [k,v] of [['yaw',yaw],['pitch',pitch]])go?bag.set(k,v,undefined,.75,.42):bag.set(k,v,0);bag.draw()},soft=(x,m)=>m*Math.tanh(x/m);
let t=null,laugh=0,mood='calm';const face=bag.face.bind(bag);bag.face=(m)=>{if(m){mood=m;if(!laugh)face(m)}else face()};
const giggle=()=>{clearTimeout(laugh);if(!laugh)say('giggle');laugh=setTimeout(()=>{laugh=0;face(mood)},1400);face('happy')};
el.addEventListener('pointerdown',(e)=>{if(t||e.target.closest('.pull')&&bag.pull.getAttribute('aria-disabled')!=='true')return;el.setPointerCapture(e.pointerId);const r=el.getBoundingClientRect();t={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,yaw:bag.get('yaw'),pitch:bag.get('pitch'),dir:0,rubs:0,px:e.clientX,far:0,vx:0};bag.held=true;
  const gx=(e.clientX-r.width/2)/(r.width/2),gy=(e.clientY-r.height*.6)/(r.height/2);bag.set('lx',gx,undefined,.16,1);bag.set('ly',gy,undefined,.16,1);if(!calm.matches){bag.v.hop.v-=130;bag.set('hop',0,undefined,.34,.5)}say('touch')});
el.addEventListener('pointermove',(e)=>{if(!t||e.pointerId!==t.id)return;const dx=e.clientX-t.x,dy=e.clientY-t.y,s=e.clientX-t.px;t.far=Math.max(t.far,Math.hypot(dx,dy));if(Math.abs(s)>5){const d=Math.sign(s);if(t.dir&&d!==t.dir&&++t.rubs>=3){giggle();t.rubs=1}t.dir=d;t.px=e.clientX}
  if(t.far>6&&!calm.matches)turn(t.yaw+soft(dx/innerWidth*3.4,1.25),t.pitch+soft(dy/innerHeight*1.5,.38))});
const lift=(e)=>{if(!t||e.pointerId!==t.id)return;const q=t;t=null;bag.held=false;turn(0,0,true);bag.gaze(0,0);if(e.type==='pointerup'&&q.far<=8&&e.timeStamp-q.at<450){if(!calm.matches){bag.v.hop.v+=300;bag.set('hop',0,undefined,.4,.5)}bag.swing(3);say('tap')}};
el.addEventListener('pointerup',lift);el.addEventListener('pointercancel',lift);
say('ready')}catch(e){say('broken')}
</script>`;
fs.writeFileSync(path.join(here, '../src/bagHtml.ts'), '// Made by scripts/make-bag.mjs. Do not edit.\nexport default ' + JSON.stringify(html) + ';\n');
console.log('bag', Math.round(html.length / 1024), 'KB');
