'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto');
const E = require('../engine.js');
const DAY = 86400000;
function mac() {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'offload-')));
  const put = (rel, data, days = 0) => { const p = path.join(home, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); const t = new Date(Date.now() - days * DAY); fs.utimesSync(p, t, t); return p; };
  const opts = { home, folders: ['Downloads', 'Desktop', 'Documents'], minCopy: 1000, big: 500000, minCache: 1000 };
  return { home, put, opts, store: path.join(home, 'Library/Application Support/Offload/Bag') };
}
const blob = (n = 9000) => crypto.randomBytes(n);
const all = (r) => Object.values(r.groups).flat();
const tree = (d) => fs.readdirSync(d, { recursive: true }).filter((p) => fs.lstatSync(path.join(d, p)).isFile()).sort().map((p) => p + crypto.createHash('md5').update(fs.readFileSync(path.join(d, p))).digest('hex'));

test('keeps exactly one of every set of copies, preferring the one outside Downloads', async () => {
  const m = mac(), b = blob();
  const keep = m.put('Documents/logo.png', b); m.put('Downloads/logo.png', b); m.put('Downloads/logo (1).png', b);
  const r = await E.scan(m.opts);
  assert.equal(r.groups.copies.length, 2); assert.ok(r.groups.copies.every((c) => c.keep === keep && !c.on));
});
test('same size but different contents is not a copy, even when only the end differs', async () => {
  const m = mac(), a = blob(200000), b = Buffer.from(a); b[199999] ^= 1;
  m.put('Downloads/a.mov', a); m.put('Downloads/b.mov', b);
  assert.equal((await E.scan(m.opts)).groups.copies.length, 0);
});
test('the kept copy never shows up in another group, so ticking everything still leaves one', async () => {
  const m = mac(), b = blob(600000);
  for (const n of ['Tool.dmg', 'Tool (1).dmg', 'Tool copy.dmg']) m.put('Downloads/' + n, b, 400);
  const r = await E.scan(m.opts); assert.equal(all(r).length, 2);
  await E.bag({ items: all(r), home: m.home, store: m.store });
  assert.deepEqual(fs.readdirSync(path.join(m.home, 'Downloads')), ['Tool.dmg']);
});
test('scanning changes nothing', async () => {
  const m = mac(), b = blob(); m.put('Downloads/a.pdf', b); m.put('Downloads/b.pdf', b); m.put('Library/Caches/com.spotify.client/x', blob(), 9);
  const before = tree(m.home); await E.scan(m.opts); assert.deepEqual(tree(m.home), before);
});
test('leaves projects, app packages, photo libraries, hidden files and shortcuts alone', async () => {
  const m = mac(), b = blob();
  m.put('Documents/keep.bin', b); m.put('Documents/site/package.json', '{}'); m.put('Documents/site/a.bin', b); m.put('Documents/site/deep/b.bin', b);
  m.put('Downloads/X.app/Contents/c.bin', b); m.put('Documents/P.photoslibrary/d.bin', b); m.put('Downloads/.hidden', b);
  fs.symlinkSync(path.join(m.home, 'Documents/keep.bin'), path.join(m.home, 'Downloads/link.bin'));
  const r = await E.scan(m.opts); assert.equal(all(r).length, 0); assert.equal(r.projects, 1);
});
test('never lists Apple or unknown caches; caches used today are not ticked', async () => {
  const m = mac(); for (const d of ['com.apple.Safari', 'CloudKit', 'mystery']) m.put(`Library/Caches/${d}/x`, blob(), 60);
  m.put('Library/Caches/com.spotify.client/x', blob(), 60); m.put('Library/Caches/com.figma.Desktop/x', blob(), 0);
  const c = (await E.scan(m.opts)).groups.caches; assert.deepEqual(c.map((x) => [x.name, x.on]).sort(), [['Figma', false], ['Spotify', true]]);
});
test('groups old installers, screenshots, big files and logs, and skips recent ones', async () => {
  const m = mac();
  m.put('Downloads/Old.dmg', blob(), 30); m.put('Downloads/New.dmg', blob(), 1); m.put('Desktop/Screenshot 2026-01-02 at 9.png', blob(), 60); m.put('Desktop/Screenshot now.png', blob(), 1);
  m.put('Documents/film.mov', blob(700000), 300); m.put('Documents/film2.mov', blob(700001), 10); m.put('Library/Logs/a/old.log', blob(), 40); m.put('Library/Logs/new.log', blob(), 1);
  const g = (await E.scan(m.opts)).groups;
  // birth time is always "now" in a test, so big files are checked through the rule's own clock
  assert.deepEqual([g.installers, g.screenshots, g.logs].map((x) => x.map((i) => i.name)), [['Old.dmg'], ['Screenshot 2026-01-02 at 9.png'], ['old.log']]);
  const later = (await E.scan({ ...m.opts, now: Date.now() + 200 * DAY })).groups.big; assert.equal(later.length, 2);
});
test('put back restores every file, byte for byte, where it was', async () => {
  const m = mac(), b = blob(); m.put('Documents/a.pdf', b); m.put('Downloads/a.pdf', b); m.put('Downloads/Old.dmg', blob(), 30); m.put('Library/Caches/com.spotify.client/deep/x', blob(), 60);
  const before = tree(m.home), r = await E.scan(m.opts), items = all(r); assert.equal(items.length, 3);
  assert.equal((await E.bag({ items, home: m.home, store: m.store })).moved, 3); assert.equal((await E.bags(m.store))[0].items.length, 3);
  assert.equal((await E.putBack(m.store)).back, 3); assert.deepEqual(tree(m.home), before); assert.equal((await E.bags(m.store)).length, 0);
});
test('put back never overwrites a new file with the same name', async () => {
  const m = mac(); m.put('Downloads/Old.dmg', 'old'.repeat(900), 30); const r = await E.scan(m.opts);
  await E.bag({ items: all(r), home: m.home, store: m.store }); m.put('Downloads/Old.dmg', 'new'); await E.putBack(m.store);
  assert.equal(fs.readFileSync(path.join(m.home, 'Downloads/Old.dmg'), 'utf8'), 'new'); assert.ok(fs.existsSync(path.join(m.home, 'Downloads/Old (put back).dmg')));
});
test('refuses a file that changed, and a copy whose kept twin is gone or changed', async () => {
  const m = mac(), b = blob(), c = blob(); const k = m.put('Documents/a.pdf', b); m.put('Downloads/a.pdf', b); const k2 = m.put('Documents/c.pdf', c); m.put('Downloads/c.pdf', c); const d = m.put('Downloads/Old.dmg', blob(), 30);
  const r = await E.scan(m.opts); fs.unlinkSync(k); fs.appendFileSync(k2, 'x'); fs.appendFileSync(d, 'x');
  const out = await E.bag({ items: all(r), home: m.home, store: m.store }); assert.equal(out.moved, 0); assert.equal(out.failed.length, 3); assert.equal((await E.bags(m.store)).length, 0);
});
test('refuses anything outside the allowed folders, even if asked', async () => {
  const m = mac(); const p = m.put('.ssh/id', 'secret'); const s = fs.lstatSync(p);
  for (const bad of [p, path.join(m.home, 'Downloads'), '/etc/hosts', path.join(m.home, 'Library/Caches/com.apple.Safari'), path.join(m.home, 'Library/Caches')])
    for (const group of ['copies', 'big', 'caches', 'logs']) assert.equal(E.allowed({ path: bad, group }, m.home), false, bad + ' ' + group);
  const out = await E.bag({ items: [{ path: p, name: 'id', group: 'big', kind: 'file', bytes: s.size, mtime: s.mtimeMs, size: 6 }], home: m.home, store: m.store }); assert.equal(out.moved, 0); assert.ok(fs.existsSync(p));
});
test('refuses a path swapped for a shortcut after the scan', async () => {
  const m = mac(); m.put('Downloads/in/Old.dmg', 'z'.repeat(3000), 30); m.put('Documents/in/Old.dmg', 'z'.repeat(3000), 1); const r = await E.scan({ ...m.opts, folders: ['Downloads'] });
  fs.renameSync(path.join(m.home, 'Downloads/in'), path.join(m.home, 'Downloads/was')); fs.symlinkSync(path.join(m.home, 'Documents/in'), path.join(m.home, 'Downloads/in'));
  assert.equal((await E.bag({ items: all(r), home: m.home, store: m.store })).moved, 0);
});
test('stops when asked', async () => { const m = mac(); m.put('Downloads/a', blob()); await assert.rejects(E.scan({ ...m.opts, isStopped: () => true }), { code: 'STOPPED' }); });
