'use strict';
/* node build.js ui  -> copies the interface in for `npm start`
   node build.js     -> dist/Offload-darwin-arm64 and dist/Offload-darwin-x64 */
const fs = require('node:fs'), path = require('node:path');
const here = __dirname, ui = path.join(here, 'ui');
fs.rmSync(ui, { recursive: true, force: true }); fs.mkdirSync(ui);
fs.copyFileSync(path.join(here, '../index.html'), path.join(ui, 'index.html'));
fs.copyFileSync(path.join(here, '../bag3d.js'), path.join(ui, 'bag3d.js'));
fs.cpSync(path.join(here, '../fonts'), path.join(ui, 'fonts'), { recursive: true });
if (process.argv[2] !== 'ui') (async () => {
  const { packager } = await import('@electron/packager');
  const why = (w) => `Offload looks in ${w} for copies and old files. Nothing moves until you say so.`;
  await packager({ dir: here, out: path.join(here, 'dist'), overwrite: true, platform: 'darwin', arch: ['arm64', 'x64'], asar: true, prune: true, electronVersion: '45.8.2',
    appBundleId: 'com.hafsohbashar.offload', appCategoryType: 'public.app-category.utilities', icon: path.join(here, 'icons/Offload.icns'), ignore: [/^\/dist/, /^\/test/, /^\/build\.js/, /^\/\.gitignore/, /^\/node_modules/],
    extendInfo: { NSDownloadsFolderUsageDescription: why('Downloads'), NSDesktopFolderUsageDescription: why('your Desktop'), NSDocumentsFolderUsageDescription: why('Documents') } });
})();
