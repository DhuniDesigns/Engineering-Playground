'use strict';
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, shell, nativeImage, powerMonitor, session, protocol } = require('electron');
const { Worker } = require('node:worker_threads');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const engine = require('./engine.js');

const testHome = !app.isPackaged && process.env.OFFLOAD_TEST_HOME;        // Only for tests. A finished app ignores it.
if (testHome) app.setPath('userData', path.join(testHome, 'Library/Application Support/Offload'));
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{ scheme: 'offload-peek', privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }]);
const HOME = testHome || os.homedir();
const store = path.join(app.getPath('userData'), 'Bag'), prefs = path.join(app.getPath('userData'), 'settings.json');
const page = path.join(__dirname, 'ui', 'index.html');
const mac = process.platform === 'darwin';

let win, panel, tray, worker, found = null, last = null, known = new Map(), packed = new Map(), leaving = false;
const defaults = { folders: ['Downloads', 'Desktop'], caches: true, weekly: false, sound: false, lastLook: 0 };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(fs.readFileSync(prefs, 'utf8')) }; } catch { /* first run */ }
const keep = () => { fs.mkdirSync(path.dirname(prefs), { recursive: true }); fs.writeFileSync(prefs, JSON.stringify(settings)); };
const tell = (m) => { for (const w of [win, panel]) if (w && !w.isDestroyed()) w.webContents.send('news', m); };
const human = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : Math.round(b / 1e6) + ' MB');

async function held() { const l = await engine.bags(store); return l.length ? { size: l.reduce((a, b) => a + b.size, 0), count: l.reduce((a, b) => a + b.items.length, 0) } : null; }
async function state() {
  const d = await fs.promises.statfs(HOME);
  return { disk: { free: d.bavail * d.bsize, total: d.blocks * d.bsize }, held: await held(), found: found && { size: found.size, groups: found.groups },
    settings: { folders: settings.folders, caches: settings.caches, weekly: settings.weekly, sound: settings.sound, login: mac && app.getLoginItemSettings().openAtLogin } };
}
function look() {
  if (worker) return Promise.resolve({ stopped: true });
  return new Promise((done) => {
    let over = false; const finish = (r) => { if (over) return; over = true; worker = null; done(r); };
    worker = new Worker(path.join(__dirname, 'scan-worker.js'), { workerData: { home: HOME, folders: settings.folders, caches: settings.caches } });
    worker.on('message', (m) => { if (m.progress) return tell(m.progress); if (m.error) return finish({ error: true });
      const r = m.result; if (r.stopped) return finish(r);
      const all = Object.values(r.groups).flat(); known = new Map(all.map((i) => [i.id, i]));
      last = r; found = { size: all.reduce((a, b) => a + b.size, 0), groups: Object.keys(r.groups).filter((k) => r.groups[k].length) };
      settings.lastLook = Date.now(); keep(); finish(r); tell({ refresh: true }); });
    worker.on('error', () => finish({ error: true })); worker.on('exit', () => finish({ error: true }));
  });
}

// Pictures and film for the previews. Only for files the last look listed, or that are in the bag now.
const FILMS = { '.mov': 'video/quicktime', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm' };
const fileOf = (id, kept) => { const i = known.get(id) || packed.get(id); return i && i.kind !== 'folder' ? (kept ? i.keep : i.path) || null : null; };
async function picture(file, px) {
  try { const t = await nativeImage.createThumbnailFromPath(file, { width: px, height: px }); if (!t.isEmpty()) return t.toDataURL(); } catch { /* Quick Look has nothing for it, or this is not a Mac */ }
  if (/\.(png|jpe?g)$/i.test(file) && (await fs.promises.stat(file)).size < 4e7) { const t = nativeImage.createFromPath(file), { width: w, height: h } = t.getSize(); if (w) return (Math.max(w, h) > px ? t.resize(w > h ? { width: px } : { height: px }) : t).toDataURL(); }
  return null;
}
function serveFilm(req) {
  const u = new URL(req.url), file = fileOf(u.hostname, u.pathname === '/kept'), type = file && FILMS[path.extname(file).toLowerCase()]; if (!type) return new Response(null, { status: 404 });
  let size; try { size = fs.lstatSync(file).size; } catch { return new Response(null, { status: 404 }); }
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''), a = m ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], size - 1) : size - 1; if (a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(require('node:stream').Readable.toWeb(fs.createReadStream(file, { start: a, end: b })), { status: m ? 206 : 200, headers: { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(b - a + 1), ...(m ? { 'Content-Range': `bytes ${a}-${b}/${size}` } : {}) } });
}
async function inside() {
  packed = new Map(); const out = [];
  for (const [n, b] of (await engine.bags(store)).entries()) for (const it of b.items) {
    const at = path.join(b.dir, it.to), rel = path.relative(HOME, it.from), st = await fs.promises.lstat(at).catch(() => null); if (!st) continue;
    const id = `p${n}x${out.length}`, i = { id, path: at, kind: st.isDirectory() ? 'folder' : 'file', group: it.group || (rel.startsWith('Library' + path.sep + 'Logs') ? 'logs' : st.isDirectory() ? 'caches' : 'big'), name: it.name || path.basename(it.from), where: path.dirname(rel), size: it.size, mtime: st.mtimeMs, used: st.mtimeMs }; packed.set(id, i); out.push(i);
  }
  return out;
}

// The window can only name things by the ids the last look handed out. It never sends a path.
let moving = Promise.resolve();
const inTurn = (f) => (moving = moving.catch(() => {}).then(f));
const api = {
  state, scan: look, stop: () => { worker?.postMessage('stop'); },
  save: (s = {}) => {
    if (Array.isArray(s.folders)) settings.folders = s.folders.filter((f) => engine.FOLDERS.includes(f));
    if (typeof s.caches === 'boolean') settings.caches = s.caches;
    if (typeof s.weekly === 'boolean') settings.weekly = s.weekly;
    if (typeof s.sound === 'boolean') settings.sound = s.sound;
    if (typeof s.login === 'boolean' && mac) app.setLoginItemSettings({ openAtLogin: s.login });
    keep();
  },
  bag: (ids) => inTurn(async () => { const items = [...new Set(ids)].map((i) => known.get(i)).filter(Boolean); known = new Map(); found = last = null; const r = await engine.bag({ items, home: HOME, store }); tell({ refresh: true }); return r; }),
  putBack: () => inTurn(async () => { const r = await engine.putBack(store); tell({ refresh: true }); return r; }),
  throwOut: () => inTurn(async () => { let size = 0, ok = true; for (const b of await engine.bags(store)) { try { await shell.trashItem(b.dir); size += b.size; } catch { ok = false; } } tell({ refresh: true }); return { size, ok }; }),
  inside, peek: async (id, o = {}) => { const file = fileOf(id, o.kept); if (!file) return { img: null }; return { img: await picture(file, o.big ? 1800 : 320).catch(() => null), film: o.big && FILMS[path.extname(file).toLowerCase()] ? `offload-peek://${id}/${o.kept ? 'kept' : 'this'}` : null }; },
  reveal: (id) => { const i = known.get(id); if (i) shell.showItemInFolder(i.path); },
  openTrash: () => { if (mac) require('node:child_process').execFile('/usr/bin/open', [path.join(HOME, '.Trash')]); },
  openPrivacy: () => shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_FilesAndFolders'),
  openMain: () => { panel?.hide(); showFound(); }, quit: () => { app.quit(); },
};
for (const [name, f] of Object.entries(api)) ipcMain.handle(name, (e, ...a) => { if (!e.senderFrame?.url.startsWith('file://')) throw new Error('no'); return f(...a); });

const web = { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false };
function openMain() {
  if (mac) app.dock.show();
  if (win) { win.show(); win.focus(); return; }
  win = new BrowserWindow({ width: 1120, height: 720, minWidth: 900, minHeight: 620, show: false, title: 'Offload', titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 20, y: 18 }, ...(mac ? { vibrancy: 'under-window', visualEffectState: 'followWindow', backgroundColor: '#00000000' } : {}), webPreferences: web });
  win.loadFile(page); win.once('ready-to-show', () => win.show());
  win.on('close', (e) => { if (leaving || !mac) return; e.preventDefault(); win.hide(); app.dock.hide(); });
  win.on('closed', () => { win = null; });
}
function showFound() { openMain(); const r = last; if (!r) return; const send = () => tell({ found: r }); if (win.webContents.isLoading()) win.webContents.once('did-finish-load', () => setTimeout(send, 400)); else send(); }
function togglePanel(_e, at) {
  if (panel?.isVisible()) return panel.hide();
  if (!panel) {
    panel = new BrowserWindow({ width: 300, height: 330, show: false, frame: false, resizable: false, movable: false, fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, ...(mac ? { vibrancy: 'popover', visualEffectState: 'active', backgroundColor: '#00000000' } : {}), webPreferences: web });
    panel.loadFile(page, { query: { view: 'mini' } }); panel.on('blur', () => panel.hide()); panel.on('closed', () => { panel = null; });
  } else tell({ refresh: true });
  const b = at || tray.getBounds(); panel.setPosition(Math.round(b.x + b.width / 2 - 150), Math.round(b.y + b.height + 6)); 
  if (panel.webContents.isLoading()) panel.once('ready-to-show', () => panel.show()); else panel.show();
}
async function weekly() {
  if (!settings.weekly || worker || Date.now() - settings.lastLook < 7 * 864e5 || powerMonitor.getSystemIdleTime() < 300 || powerMonitor.isOnBatteryPower() || (await held())) return;
  const r = await look(); if (!r.groups || found.size < 5e8) return;
  const n = new Notification({ title: `I found ${human(found.size)} you may not need`, body: 'Nothing has been moved. Have a look when you have a minute.' });
  n.on('click', showFound); n.show();
}

app.on('second-instance', openMain); app.on('activate', openMain); app.on('before-quit', () => { leaving = true; });
app.on('window-all-closed', () => { if (!mac) app.quit(); });
app.on('web-contents-created', (_e, c) => { c.setWindowOpenHandler(() => ({ action: 'deny' })); c.on('will-navigate', (e) => e.preventDefault()); });
app.whenReady().then(() => {
  protocol.handle('offload-peek', serveFilm);
  session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { label: 'Window', submenu: [{ role: 'minimize' }, { role: 'close' }] }]));
  const icon = nativeImage.createFromPath(path.join(__dirname, 'icons', 'bagTemplate.png')); icon.setTemplateImage(true);
  try { tray = new Tray(icon); tray.setToolTip('Offload'); tray.on('click', togglePanel); } catch { /* no menu bar here */ }
  if (mac && app.getLoginItemSettings().wasOpenedAtLogin) app.dock.hide(); else openMain();
  setInterval(() => weekly().catch(() => {}), 30 * 60000);
});
