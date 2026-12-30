// Scripts the cursor acts out in each demo's embed preview (see embed.js). Steps: tap, hold, drag, type, key, keys, move, wait, call.
window.__ghostScripts = {
  "light-switch": { steps: [["tap", "#next"], ["wait", 1300], ["tap", "#next"], ["wait", 1300], ["tap", "#next"], ["wait", 1200], ["tap", "#anat"], ["wait", 2200], ["tap", "#anat"], ["wait", 900], ["drag", "#tl", [-200, 0], 1400, 0.75, 0.5], ["wait", 1200]] },
  "airtime-topup": { steps: [["tap", "#openBtn"], ["wait", 900], ["tap", ".pp:nth-of-type(2)"], ["wait", 600], ["drag", "#ruler", [-140, 0], 1200], ["wait", 700], ["drag", "#knob", [290, 0], 900], ["wait", 3200]] },
  "bank-transfer": { steps: [["wait", 600], ["hold", "#hold", 2200], ["wait", 2600], ["tap", "#aImg"], ["wait", 1600]] },
  "transfer-pending": { steps: [["tap", ".pp:nth-of-type(2)"], ["wait", 900], ["tapc", "text:1"], ["tapc", "text:5"], ["tapc", "text:000"], ["wait", 600], ["drag", "#knob", [300, 0], 1000], ["wait", 7000]] },
  "bvn-verify": { steps: [["tap", "#go0"], ["wait", 1300], ["tap", "#paste"], ["wait", 1300], ["tap", "#go1"], ["wait", 2200], ["type", "#otpI", "482913", 160], ["wait", 5000]] },
  "two-keys": { steps: [["wait", 600], ["tap", "#stop"], ["wait", 4500], ["tap", "#pay"], ["wait", 1800], ["tap", "#rs"], ["wait", 4500]] },
  "crypto-naira": { steps: [["wait", 600], ["tap", "#next"], ["wait", 1800], ["drag", "#thumb", [240, 0], 1100], ["wait", 7000]] },
  "fabric-sheet": { delay: 600, steps: [["click", "#demo"], ["wait", 14000]] },
  "scale-model": { steps: [["wait", 1200], ["tap", ".pill"], ["wait", 1600], ["tap", "[aria-label='Ten more']"], ["wait", 700], ["tap", "[aria-label='Ten more']"], ["wait", 1200], ["tap", ".pill"], ["wait", 2200], ["tap", ".pill"], ["wait", 2200], ["tap", ".pill"], ["wait", 2600], ["tap", ".pill"], ["wait", 9000]] },
  "share-ticket": { steps: [["wait", 2600], ["drag", ".ticket", [0, 420], 1000], ["wait", 2200]] },
  "glass-slider/volume": { steps: [["drag", ".thumb", [-220, 0], 1100], ["wait", 500], ["drag", ".thumb", [300, 0], 1300], ["wait", 500], ["drag", ".thumb", [-120, 0], 900], ["wait", 800]] },
  "glass-slider/text-size": { steps: [["drag", ".thumb", [190, 0], 1300], ["wait", 600], ["drag", ".thumb", [-260, 0], 1400], ["wait", 600], ["drag", ".thumb", [90, 0], 900], ["wait", 800]] },
  "glass-slider/speed": { steps: [["drag", ".thumb", [260, 0], 1300], ["wait", 700], ["drag", ".thumb", [-200, 0], 1300], ["wait", 800]] },
  "agent-cards": { delay: 600, steps: [["click", "#demo"], ["wait", 16000]] },
  "agent-cards-2": { delay: 600, steps: [["click", "#demo"], ["wait", 18000]] },
  "ai-input": { steps: [["type", "#ta", "Who takes more corners this season?"], ["wait", 500], ["key", "Enter", "#ta"], ["wait", 3000]] },
  "squeeze-upload": { steps: [["tap", "#plus"], ["wait", 1400], ["tap", "#plus"], ["wait", 600], ["tap", "#mic"], ["wait", 4000]] },
  "record-player": { keepChrome: true, steps: [["tap", ".sleeve.focus", 0.5, 0.35], ["wait", 2400], ["tap", "#b33"], ["wait", 7000]] },
  "apex-footer": { steps: [["wait", 1600], ["drag", ".blob-3", [-60, -150], 1000], ["wait", 900], ["drag", ".blob-5", [-120, -110], 1000], ["wait", 1500]] },
  "ata-rodo": { steps: [["drag", ".stk", [250, 40], 1200], ["wait", 1500], ["drag", ".stk:nth-of-type(5)", [-240, 60], 1200], ["wait", 1500], ["tap", "#next"], ["wait", 2200]] },
  "password-strength": { delay: 600, steps: [["click", "#demo"], ["wait", 12000]] },
  "phoenix-journal": { delay: 600, steps: [["click", "#demo"], ["wait", 14000]] },
  "coffee-dial": { steps: [["tap", "#lb2"], ["wait", 800], ["tap", "#plus"], ["wait", 500], ["tap", "#plus"], ["wait", 600], ["tap", "#milkType"], ["wait", 700], ["tap", "#iPlus"], ["wait", 600], ["tap", "#lb0"], ["wait", 900], ["tap", "#order"], ["wait", 2200]] },
  "status-pills": { steps: [["tap", ".dot-btn"], ["wait", 1400], ["tap", ".dot-btn"], ["wait", 1400], ["tap", ".dot-btn"], ["wait", 1400], ["tap", ".dot-btn"], ["wait", 1400]] },
  "delete-undo": { steps: [["move", ".row:nth-of-type(2)"], ["wait", 500], ["drag", ".row:nth-of-type(2)", [-300, 0], 650, 0.6], ["wait", 2000], ["tap", "text:Undo"], ["wait", 1800], ["move", () => document.querySelectorAll(".row")[3]], ["wait", 400], ["drag", () => document.querySelectorAll(".row")[3], [-300, 0], 650, 0.6], ["wait", 2600]] },
  "rent-stamp": { steps: [["wait", 500], ["tap", "#hGo"], ["wait", 2600], ["tap", "#bGo"], ["wait", 3800], ["tap", "text:Pay the account on my lease"], ["wait", 2200], ["tap", "#tapS"], ["wait", 5500]] },
};
// Embed mode for portfolio previews: add ?embed to a demo's URL.
// Hides the demo's own control bar and hint line, keeps "Play demo" demos playing on a loop,
// and lets every other demo play itself: a small cursor acts out the interaction, then it starts again.
// The moment a visitor clicks, types or scrolls inside the demo, the cursor goes away and it's theirs.
(() => {
  const qs = new URLSearchParams(location.search);
  if (!qs.has("embed")) return;
  document.documentElement.classList.add("embed");
  const css = document.createElement("style");
  css.textContent = `html.embed .ctrl,html.embed .controls,html.embed p.hint,html.embed .hintline,html.embed [data-embed-hide]{display:none!important}
  .ghost-cur{position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;z-index:2147483647;pointer-events:none;
    background:rgba(255,255,255,.55);border:1.5px solid rgba(20,20,22,.55);box-shadow:0 4px 14px rgba(0,0,0,.18),inset 0 0 0 4px rgba(255,255,255,.35);
    backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);opacity:0;transition:opacity .35s ease,scale .16s cubic-bezier(.23,1,.32,1);will-change:transform}
  .ghost-cur.on{opacity:1}.ghost-cur.down{scale:.78;background:rgba(255,255,255,.8)}
  html.ghost-out body{opacity:0;transition:opacity .35s ease}`;
  document.head.appendChild(css);

  const key = location.pathname.replace(/^.*?Engineering-Playground\//i, "").replace(/^\//, "").replace(/\/(index\.html)?$/, "");
  const S = window.__ghostScripts || {};

  // Synthetic pointers have no real pointer behind them, so capture calls would throw and stop the demo's handler.
  for (const m of ["setPointerCapture", "releasePointerCapture"]) {
    const f = Element.prototype[m];
    Element.prototype[m] = function (id) { try { return f.call(this, id); } catch (_) {} };
  }

  let stopped = false, cur = null, x = innerWidth / 2, y = innerHeight * 0.8;
  const STOP = {};
  const sleep = ms => new Promise((res, rej) => { const t0 = performance.now();
    const tick = () => { if (stopped) return rej(STOP); if (document.hidden) return setTimeout(tick, 200);
      performance.now() - t0 >= ms ? res() : setTimeout(tick, Math.min(60, ms)); }; tick(); });
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const $ = s => typeof s === "function" ? s() : s.startsWith("text:") ? [...document.querySelectorAll("button,[role=button],a")].find(b => vis(b) && b.innerText.trim().startsWith(s.slice(5))) : document.querySelector(s);
  const at = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
  const place = () => { if (cur) cur.style.transform = `translate(${x}px,${y}px)`; };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const glide = async (tx, ty, ms = 520) => { const sx = x, sy = y, t0 = performance.now();
    if (!cur) { cur = document.createElement("div"); cur.className = "ghost-cur"; document.body.appendChild(cur); place(); await sleep(30); cur.classList.add("on"); }
    while (true) { if (stopped) throw STOP; const k = Math.min(1, (performance.now() - t0) / ms), e = ease(k);
      x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; place(); if (k >= 1) break; await new Promise(r => requestAnimationFrame(r)); } };
  const hit = () => document.elementFromPoint(x, y);
  const fire = (type, el, extra = {}) => { if (!el) return;
    const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, view: window, button: 0, buttons: /down|move/.test(type) && !/up/.test(type) ? 1 : 0, ...extra };
    const E = type.startsWith("pointer") ? PointerEvent : type === "click" ? MouseEvent : MouseEvent;
    el.dispatchEvent(new E(type, type.startsWith("pointer") ? { pointerId: 7, pointerType: "mouse", isPrimary: true, width: 1, height: 1, pressure: /down|move/.test(type) && o.buttons ? .5 : 0, ...o } : o)); };
  const down = el => { cur && cur.classList.add("down"); fire("pointerover", el); fire("pointerenter", el); fire("pointerdown", el); fire("mousedown", el); };
  const up = el => { fire("pointerup", el); fire("mouseup", el); cur && cur.classList.remove("down"); };

  const steps = {
    async wait(ms) { await sleep(ms); },
    async move(sel, fx, fy) { const el = $(sel); if (!vis(el)) return; await glide(...at(el, fx, fy)); fire("pointermove", hit() || el, { buttons: 0 }); fire("mouseover", hit() || el); },
    async tap(sel, fx, fy) { const el = $(sel); if (!vis(el)) return console.debug("ghost: no", sel);
      await glide(...at(el, fx, fy)); await sleep(90); const t = hit() || el; down(t); await sleep(110); up(t); fire("click", t); if (t.focus && /INPUT|TEXTAREA/.test(t.tagName)) t.focus(); await sleep(60); },
    // click only, for keypads that react to both the pointer and the click
    async tapc(sel, fx, fy) { const el = $(sel); if (!vis(el)) return console.debug("ghost: no", sel);
      await glide(...at(el, fx, fy), 380); cur && cur.classList.add("down"); await sleep(110); el.click(); cur && cur.classList.remove("down"); await sleep(120); },
    async hold(sel, ms = 1500, fx, fy) { const el = $(sel); if (!vis(el)) return console.debug("ghost: no", sel);
      await glide(...at(el, fx, fy)); await sleep(80); const t = hit() || el; down(t); try { await sleep(ms); } finally { up(t); } fire("click", t); },
    // drag from an element by dx,dy pixels (or to another element), over ms
    async drag(sel, to, ms = 900, fx, fy) { const el = $(sel); if (!vis(el)) return console.debug("ghost: no", sel);
      await glide(...at(el, fx, fy)); await sleep(90); const t = hit() || el, sx = x, sy = y;
      let tx, ty; if (Array.isArray(to)) { tx = sx + to[0]; ty = sy + to[1]; } else { const d = $(to); if (!d) return; [tx, ty] = at(d); }
      down(t); const t0 = performance.now();
      try { while (true) { const k = Math.min(1, (performance.now() - t0) / ms), e = ease(k); x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; place();
          fire("pointermove", t); fire("mousemove", t); if (k >= 1) break; await sleep(16); }
        await sleep(60); } finally { up(t); } },
    async type(sel, text, gap = 85) { const el = $(sel); if (!el) return console.debug("ghost: no", sel);
      if (vis(el)) { await glide(...at(el, 0.25, 0.5)); await sleep(60); fire("pointerdown", el); fire("mousedown", el); fire("pointerup", el); fire("mouseup", el); fire("click", el); }
      el.focus && el.focus();
      for (const ch of text) { if (stopped) throw STOP;
        el.dispatchEvent(new KeyboardEvent("keydown", { key: ch, bubbles: true }));
        const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value"); setter && setter.set ? setter.set.call(el, el.value + ch) : (el.value += ch);
        el.dispatchEvent(new InputEvent("input", { bubbles: true, data: ch, inputType: "insertText" }));
        el.dispatchEvent(new KeyboardEvent("keyup", { key: ch, bubbles: true })); await sleep(gap + Math.random() * 60); }
      el.dispatchEvent(new Event("change", { bubbles: true })); },
    async key(k, target) { const el = (target && $(target)) || document.activeElement || document.body;
      el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })); await sleep(50); el.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true })); },
    async keys(str, gap = 160) { for (const k of str) { await steps.key(k); await sleep(gap); } },
    async click(sel) { const el = $(sel); el && el.click(); },
    async call(fn) { await fn(); },
    async away() { if (cur) { cur.classList.remove("on"); await sleep(380); cur.remove(); cur = null; } },
  };

  const run = async script => {
    try {
      await sleep(script.delay ?? 900);
      for (const s of script.steps) { const [name, ...args] = s; await steps[name](...args); }
      await steps.away(); await sleep(script.rest ?? 2600);
      if (script.loop === false) return;
      document.documentElement.classList.add("ghost-out"); await sleep(380);
      if (!stopped) location.reload();
    } catch (e) { if (e !== STOP) console.warn("ghost:", e); }
  };
  const stop = e => { if (!e.isTrusted || stopped) return; stopped = true; document.documentElement.classList.remove("ghost-out");
    if (cur) { cur.classList.remove("on"); setTimeout(() => cur && cur.remove(), 400); } };
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(t => addEventListener(t, stop, { capture: true, passive: true }));

  const start = () => {
    // most demos hide their chrome on H
    const script = S[key];
    if (!(script && script.keepChrome)) document.dispatchEvent(new KeyboardEvent("keydown", { key: "h", bubbles: true }));
    if (script) return run(script);
    const play = document.getElementById("play");
    if (play && /play/i.test(play.textContent)) {
      play.click();
      // demos ignore the click while they're running, so this just restarts each one when it ends
      setInterval(() => { if (!document.hidden && !stopped) play.click(); }, 2500);
    }
  };
  if (document.readyState === "complete") setTimeout(start, 500); else addEventListener("load", () => setTimeout(start, 500));
})();
