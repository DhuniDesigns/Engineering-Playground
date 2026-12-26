'use strict';
/* Offload's file engine. No Electron in here, so it can be tested on its own.
   Rules that must always hold:
   1. scan() only reads. It never changes a file.
   2. bag() only moves things scan() listed, and only if they have not changed since.
   3. When files are copies of each other, one is always kept, and that one is never listed anywhere.
   4. Nothing is deleted. Things move to a bag that can be put back exactly where they were. */
const fs = require('node:fs/promises');
const { createReadStream } = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DAY = 86400000;
const MB = 1000 * 1000;
const FOLDERS = ['Downloads', 'Desktop', 'Documents', 'Movies', 'Pictures'];

// Folders macOS shows as one file. Looking inside them, or taking a piece out, would break them.
const PACKAGES = new Set(['.app', '.photoslibrary', '.photolibrary', '.aplibrary', '.musiclibrary', '.tvlibrary', '.imovielibrary', '.fcpbundle',
  '.bundle', '.framework', '.logicx', '.band', '.key', '.pages', '.numbers', '.rtfd', '.sketch', '.xcodeproj', '.xcworkspace', '.playground',
  '.lrlibrary', '.lrdata', '.cocatalog', '.dvdmedia', '.sparsebundle', '.pvm', '.utm', '.vmwarevm', '.screenflow', '.download', '.backupbundle', '.theater', '.lproj', '.plugin']);
// Any of these means a folder is somebody's work in progress, so the whole folder is left alone.
const PROJECT_MARKS = new Set(['.git', 'package.json', 'Cargo.toml', 'pyproject.toml', 'requirements.txt', 'go.mod', 'Podfile', 'Gemfile', 'pom.xml', 'build.gradle', 'composer.json', 'pubspec.yaml', 'Package.swift', 'Makefile']);
const SKIP_DIRS = new Set(['node_modules', 'Library', 'venv', '__pycache__']);

const KNOWN_CACHES = { Homebrew: 'Homebrew', pip: 'Python packages', Yarn: 'Yarn', pnpm: 'pnpm', Google: 'Google Chrome', Firefox: 'Firefox', Mozilla: 'Firefox', BraveSoftware: 'Brave',
  'ms-playwright': 'Playwright browsers', 'node-gyp': 'Node build tools', electron: 'Electron downloads', typescript: 'TypeScript', CocoaPods: 'CocoaPods', 'go-build': 'Go', Arc: 'Arc', 'Microsoft Edge': 'Microsoft Edge' };
const NAMES = { spotify: 'Spotify', figma: 'Figma', microsoft: 'Microsoft', adobe: 'Adobe', tinyspeck: 'Slack', hnc: 'Discord', readdle: 'Readdle', openai: 'OpenAI', anthropic: 'Claude', google: 'Google', zoom: 'Zoom', todesktop: 'Cursor or another app', whatsapp: 'WhatsApp' };

const idOf = (p) => crypto.createHash('sha1').update(p).digest('hex').slice(0, 16);
const inside = (p, root) => p.startsWith(root + path.sep);
const denied = (e) => e && (e.code === 'EPERM' || e.code === 'EACCES');

class Stopped extends Error { constructor() { super('stopped'); this.code = 'STOPPED'; } }

function cacheName(dir) {
  if (KNOWN_CACHES[dir]) return KNOWN_CACHES[dir];
  const m = /^[a-z]{2,6}\.([\w-]+)\.[\w.-]+$/i.exec(dir);
  if (!m || /^com\.apple\./i.test(dir)) return null;       // Unknown or Apple's own: leave it.
  const k = m[1].toLowerCase();
  return NAMES[k] || m[1][0].toUpperCase() + m[1].slice(1);
}

async function hashFile(file, limit, check) {
  const h = crypto.createHash('sha256');
  for await (const chunk of createReadStream(file, { highWaterMark: 1 << 20, ...(limit ? { end: limit - 1 } : {}) })) { check(); h.update(chunk); }
  return h.digest('hex');
}

async function measure(dir, check) {
  let size = 0, newest = 0; const todo = [dir];
  while (todo.length) {
    check();
    const d = todo.pop(); let list;
    try { list = await fs.readdir(d, { withFileTypes: true }); } catch { continue; }
    for (const e of list) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { todo.push(p); continue; }
      if (!e.isFile()) continue;
      try { const s = await fs.lstat(p); size += s.blocks * 512; newest = Math.max(newest, s.mtimeMs); } catch { /* gone already */ }
    }
  }
  return { size, newest };
}

// The one to keep: not in Downloads, no "copy" or "(1)" in its name, then the oldest.
const looksCopied = (n) => /(\bcopy\b|\(\d+\)|\bduplicate\b| \d+)(?=\.[^.]+$|$)/i.test(n);
function keeperFirst(a, b, home) {
  const inDl = (f) => (inside(f.path, path.join(home, 'Downloads')) ? 1 : 0);
  return inDl(a) - inDl(b) || looksCopied(a.name) - looksCopied(b.name) || a.born - b.born || a.path.length - b.path.length || (a.path < b.path ? -1 : 1);
}

async function scan({ home, folders = ['Downloads', 'Desktop'], caches = true, now = Date.now(), minCopy = 50 * 1000, big = 200 * MB, minCache = MB,
  onProgress = () => {}, isStopped = () => false }) {
  home = await fs.realpath(home);
  const check = () => { if (isStopped()) throw new Stopped(); };
  const files = [], blocked = [], groups = { caches: [], logs: [], copies: [], installers: [], screenshots: [], big: [] };
  let seen = 0, projects = 0, cloud = 0, last = 0;
  const tick = (step, where) => { const t = Date.now(); if (t - last > 80) { last = t; onProgress({ step, seen, where }); } };

  for (const name of folders.filter((f) => FOLDERS.includes(f))) {
    const root = path.join(home, name); const todo = [root];
    while (todo.length) {
      check();
      const dir = todo.pop(); let list;
      try { list = await fs.readdir(dir, { withFileTypes: true }); }
      catch (e) { if (dir === root && denied(e)) blocked.push(name); continue; }
      if (dir !== root && list.some((e) => PROJECT_MARKS.has(e.name))) { projects++; continue; }
      for (const e of list) {
        if (e.name.startsWith('.') || e.isSymbolicLink()) continue;
        const p = path.join(dir, e.name), ext = path.extname(e.name).toLowerCase();
        if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !PACKAGES.has(ext)) todo.push(p); continue; }
        if (!e.isFile()) continue;
        let s; try { s = await fs.lstat(p); } catch { continue; }
        seen++; tick('looking', path.relative(home, dir));
        if (s.size > 0 && s.blocks === 0 && s.size > 4096) { cloud++; continue; }   // In iCloud only. Reading it would download it.
        if (!s.size) continue;
        files.push({ path: p, name: e.name, ext, size: s.size, disk: s.blocks * 512, mtime: s.mtimeMs, born: s.birthtimeMs || s.mtimeMs, used: Math.max(s.atimeMs, s.mtimeMs, s.birthtimeMs || 0), key: s.dev + ':' + s.ino, links: s.nlink });
      }
    }
  }

  const taken = new Set();
  const add = (g, f, extra = {}) => { taken.add(f.path); groups[g].push({ id: idOf(f.path), group: g, kind: 'file', path: f.path, name: f.name, where: path.relative(home, path.dirname(f.path)) || '~', size: Math.min(f.size, f.disk || f.size), bytes: f.size, mtime: f.mtime, used: f.used, on: false, ...extra }); };

  // Exact copies: same length, then same start, then same whole contents.
  const bySize = new Map();
  for (const f of files) if (f.size >= minCopy && f.links === 1) (bySize.get(f.size) || bySize.set(f.size, []).get(f.size)).push(f);
  const split = async (list, limit) => {
    const m = new Map();
    for (const f of list) { check(); tick('comparing', path.relative(home, f.path)); let h; try { h = await hashFile(f.path, limit, check); } catch (e) { if (e.code === 'STOPPED') throw e; continue; } (m.get(h) || m.set(h, []).get(h)).push(f); }
    return [...m].filter(([, l]) => l.length > 1);
  };
  for (const same of bySize.values()) {
    if (same.length < 2) continue;
    for (const [, l] of await split(same, 65536)) for (const [hash, copies] of await split(l, 0)) {
      copies.sort((a, b) => keeperFirst(a, b, home));
      const keep = copies.shift();
      taken.add(keep.path);                                   // The kept one can never appear in another group.
      for (const c of copies) add('copies', c, { hash, keep: keep.path, keepName: keep.name, keepWhere: path.relative(home, path.dirname(keep.path)) || '~', keepSize: keep.size, keepMtime: keep.mtime });
    }
  }
  for (const f of files) {
    if (taken.has(f.path)) continue;
    const age = now - f.mtime, top = path.relative(home, f.path).split(path.sep)[0];
    if (['.dmg', '.pkg', '.xip', '.mpkg'].includes(f.ext) && age > 7 * DAY) add('installers', f);
    else if (/^(screenshot|screen shot|screen recording|cleanshot|simulator screen)/i.test(f.name) && ['Desktop', 'Downloads', 'Pictures', 'Documents'].includes(top) && age > 30 * DAY) add('screenshots', f);
    else if (f.size >= big && now - f.used > 180 * DAY) add('big', f);
  }

  if (caches) {
    const folderItem = (g, p, name, m, extra) => groups[g].push({ id: idOf(p), group: g, kind: 'folder', path: p, name, where: path.relative(home, path.dirname(p)), size: m.size, bytes: m.size, mtime: m.newest, used: m.newest, busy: now - m.newest < DAY, on: now - m.newest >= DAY, ...extra });
    const cdir = path.join(home, 'Library', 'Caches'); let list = [];
    try { list = await fs.readdir(cdir, { withFileTypes: true }); } catch (e) { if (denied(e)) blocked.push('App caches'); }
    for (const e of list) {
      const nice = e.isDirectory() && cacheName(e.name); if (!nice) continue;
      const p = path.join(cdir, e.name); tick('caches', nice);
      const m = await measure(p, check); if (m.size >= minCache) folderItem('caches', p, nice, m);
    }
    for (const [rel, nice] of [['.npm/_cacache', 'npm downloads'], ['Library/Developer/Xcode/DerivedData', 'Xcode build files']]) {
      const p = path.join(home, rel); try { if (!(await fs.lstat(p)).isDirectory()) continue; } catch { continue; }
      const m = await measure(p, check); if (m.size >= minCache) folderItem('caches', p, nice, m);
    }
    const todo = [path.join(home, 'Library', 'Logs')];
    while (todo.length) {
      check(); const d = todo.pop(); let l; try { l = await fs.readdir(d, { withFileTypes: true }); } catch { continue; }
      for (const e of l) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) { todo.push(p); continue; }
        if (!e.isFile() || e.name.startsWith('.')) continue;
        try { const s = await fs.lstat(p); if (s.size && now - s.mtimeMs > 14 * DAY) add('logs', { path: p, name: e.name, size: s.size, disk: s.blocks * 512, mtime: s.mtimeMs, used: s.mtimeMs }, { on: true }); } catch { /* gone */ }
      }
    }
  }
  for (const g of Object.values(groups)) g.sort((a, b) => b.size - a.size);
  return { at: now, home, seen, projects, cloud, blocked, groups };
}

/* ---------- the bag ---------- */
function allowed(item, home) {
  const rel = path.relative(home, item.path); if (rel.startsWith('..') || path.isAbsolute(rel)) return false;
  const parts = rel.split(path.sep);
  if (item.group === 'caches') return (parts.length === 3 && parts[0] === 'Library' && parts[1] === 'Caches' && !!cacheName(parts[2])) || rel === path.join('.npm', '_cacache') || rel === path.join('Library', 'Developer', 'Xcode', 'DerivedData');
  if (item.group === 'logs') return parts.length > 2 && parts[0] === 'Library' && parts[1] === 'Logs';
  return parts.length > 1 && FOLDERS.includes(parts[0]);
}
async function unchanged(p, size, mtime) { try { const s = await fs.lstat(p); return s.isFile() && s.size === size && s.mtimeMs === mtime; } catch { return false; } }

async function bag({ items, home, store, now = new Date() }) {
  home = await fs.realpath(home);
  const n = (v) => String(v).padStart(2, '0');
  const name = `Offload bag ${now.getFullYear()}-${n(now.getMonth() + 1)}-${n(now.getDate())} ${n(now.getHours())}.${n(now.getMinutes())}.${n(now.getSeconds())}`;
  let dir = path.join(store, name); await fs.mkdir(store, { recursive: true });
  for (let i = 2; ; i++) { try { await fs.mkdir(dir); break; } catch (e) { if (e.code !== 'EEXIST') throw e; dir = path.join(store, `${name} ${i}`); } }
  const plan = items.map((it, i) => ({ from: it.path, to: path.join(String(i + 1), path.basename(it.path)), size: it.size, group: it.group, name: it.name }));
  // Written before anything moves, so a crash half way can still be put back.
  await fs.writeFile(path.join(dir, 'where these came from.json'), JSON.stringify({ made: now.toISOString(), items: plan }, null, 1));
  const failed = []; let moved = 0, size = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i]; const fail = (why) => failed.push({ name: it.name, why });
    if (!allowed(it, home)) { fail('It is outside the folders I may touch.'); continue; }
    let real; try { real = await fs.realpath(it.path); } catch { fail('It is already gone.'); continue; }
    if (real !== it.path) { fail('It is a shortcut to somewhere else.'); continue; }
    if (it.kind === 'file' && !(await unchanged(it.path, it.bytes, it.mtime))) { fail('It changed since I looked.'); continue; }
    if (it.group === 'copies' && !(await unchanged(it.keep, it.keepSize, it.keepMtime))) { fail('The other copy moved or changed, so I kept this one.'); continue; }
    const to = path.join(dir, plan[i].to);
    try { await fs.mkdir(path.dirname(to)); await fs.rename(it.path, to); moved++; size += it.size; }
    catch (e) { fail(e.code === 'EXDEV' ? 'It is on another drive.' : denied(e) ? 'macOS did not let me move it.' : 'It would not move.'); await fs.rmdir(path.dirname(to)).catch(() => {}); }
  }
  if (!moved) await fs.rm(dir, { recursive: true });         // Holds only our own note at this point.
  return { moved, size, failed };
}

async function bags(store) {
  let list; try { list = await fs.readdir(store, { withFileTypes: true }); } catch { return []; }
  const out = [];
  for (const e of list) if (e.isDirectory() && e.name.startsWith('Offload bag ')) {
    const dir = path.join(store, e.name);
    try {
      const note = JSON.parse(await fs.readFile(path.join(dir, 'where these came from.json'), 'utf8')); const items = [];
      for (const it of note.items) { try { await fs.lstat(path.join(dir, it.to)); items.push(it); } catch { /* never moved, or put back */ } }
      if (items.length) out.push({ dir, made: note.made, items, size: items.reduce((a, b) => a + b.size, 0) });
    } catch { /* not one of ours */ }
  }
  return out;
}

async function putBack(store) {
  let back = 0; const failed = [];
  for (const b of await bags(store)) {
    let left = 0;
    for (const it of b.items) {
      const src = path.join(b.dir, it.to); let to = it.from;
      try {
        await fs.mkdir(path.dirname(to), { recursive: true });
        const x = path.parse(it.from);
        for (let i = 1; ; i++) { try { await fs.lstat(to); } catch { break; } to = path.join(x.dir, `${x.name} (put back${i > 1 ? ' ' + i : ''})${x.ext}`); }
        await fs.rename(src, to); await fs.rmdir(path.dirname(src)).catch(() => {}); back++;
      } catch { left++; failed.push({ name: path.basename(it.from), why: 'It would not go back. It is still in the bag.' }); }
    }
    if (!left) { await fs.unlink(path.join(b.dir, 'where these came from.json')).catch(() => {}); await fs.rmdir(b.dir).catch(() => {}); }
  }
  return { back, failed };
}

module.exports = { scan, bag, bags, putBack, allowed, cacheName, FOLDERS };
