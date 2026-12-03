// Minimal chrome.storage.sync mock for local tests and screenshots.
// Loaded with page.addInitScript() before any extension script runs.
// Usage: set window.__DIAL_SEED__ to the initial sync storage object.
(() => {
  const seed = window.__DIAL_SEED__ || {};
  const data = JSON.parse(JSON.stringify(seed));
  const listeners = [];

  function emit(changes) {
    if (!Object.keys(changes).length) return;
    listeners.forEach(fn => {
      try { fn(changes, 'sync'); } catch (_) { /* listener errors are isolated */ }
    });
  }

  function read(keys) {
    if (keys === null || keys === undefined) return { ...data };
    if (typeof keys === 'string') return { [keys]: data[keys] };
    if (Array.isArray(keys)) {
      const out = {};
      keys.forEach(k => { out[k] = data[k]; });
      return out;
    }
    const out = {};
    Object.keys(keys).forEach(k => {
      out[k] = Object.prototype.hasOwnProperty.call(data, k) ? data[k] : keys[k];
    });
    return out;
  }

  const sync = {
    QUOTA_BYTES: 102400,
    QUOTA_BYTES_PER_ITEM: 8192,
    MAX_ITEMS: 512,

    get(keys, cb) {
      const result = read(keys);
      if (typeof cb === 'function') queueMicrotask(() => cb(result));
      return Promise.resolve(result);
    },

    set(items, cb) {
      const changes = {};
      Object.keys(items).forEach(k => {
        changes[k] = { oldValue: data[k], newValue: items[k] };
        data[k] = JSON.parse(JSON.stringify(items[k]));
      });
      if (typeof cb === 'function') queueMicrotask(cb);
      queueMicrotask(() => emit(changes));
      return Promise.resolve();
    },

    remove(keys, cb) {
      const list = Array.isArray(keys) ? keys : [keys];
      const changes = {};
      list.forEach(k => {
        if (Object.prototype.hasOwnProperty.call(data, k)) {
          changes[k] = { oldValue: data[k], newValue: undefined };
          delete data[k];
        }
      });
      if (typeof cb === 'function') queueMicrotask(cb);
      queueMicrotask(() => emit(changes));
      return Promise.resolve();
    },

    clear(cb) {
      const changes = {};
      Object.keys(data).forEach(k => {
        changes[k] = { oldValue: data[k] };
        delete data[k];
      });
      if (typeof cb === 'function') queueMicrotask(cb);
      queueMicrotask(() => emit(changes));
      return Promise.resolve();
    },

    onChanged: {
      addListener(fn) { listeners.push(fn); },
      removeListener(fn) {
        const i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      }
    }
  };

  window.__DIAL_MOCK_DATA__ = data;

  window.chrome = {
    runtime: {
      id: 'dial-test-extension',
      get lastError() { return undefined; },
      getURL(path) { return new URL(String(path).replace(/^\//, ''), location.href).href; }
    },
    storage: {
      sync,
      onChanged: sync.onChanged
    },
    tabs: {
      create() { return Promise.resolve({ id: 1 }); }
    }
  };
})();
