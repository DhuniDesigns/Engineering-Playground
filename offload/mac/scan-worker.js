'use strict';
const { parentPort, workerData } = require('node:worker_threads');
const { scan } = require('./engine.js');
let stopped = false; parentPort.on('message', () => { stopped = true; });
scan({ ...workerData, onProgress: (p) => parentPort.postMessage({ progress: p }), isStopped: () => stopped })
  .then((r) => parentPort.postMessage({ result: r }), (e) => parentPort.postMessage(e.code === 'STOPPED' ? { result: { stopped: true } } : { error: String(e.message) }))
  .finally(() => parentPort.close());
