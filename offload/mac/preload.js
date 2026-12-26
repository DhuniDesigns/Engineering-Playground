'use strict';
const { contextBridge, ipcRenderer: ipc } = require('electron');
const call = (name) => (...a) => ipc.invoke(name, ...a);
contextBridge.exposeInMainWorld('offload', { ...Object.fromEntries(['state', 'save', 'scan', 'stop', 'bag', 'putBack', 'throwOut', 'reveal', 'peek', 'inside', 'openTrash', 'openPrivacy', 'openMain', 'quit'].map((n) => [n, call(n)])),
  on: (f) => { ipc.on('news', (_e, m) => f(m)); } });
