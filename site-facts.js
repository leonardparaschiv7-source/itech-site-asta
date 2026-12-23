// config.js writes to window.ITECH_CONFIG; the Worker has no window, so give it one before importing config.js.
globalThis.window = globalThis;
