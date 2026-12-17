(function (global) {
  function createDisposer() {
    const cleanups = [];
    let disposed = false;
    return {
      add(cleanup) {
        if (typeof cleanup !== 'function') return () => {};
        if (disposed) { cleanup(); return () => {}; }
        cleanups.push(cleanup);
        return () => {
          const index = cleanups.indexOf(cleanup);
          if (index !== -1) cleanups.splice(index, 1);
          cleanup();
        };
      },
      listen(target, type, listener, options) {
        if (!target || typeof target.addEventListener !== 'function') return () => {};
        target.addEventListener(type, listener, options);
        return this.add(() => target.removeEventListener(type, listener, options));
      },
      timeout(callback, delay) {
        const id = setTimeout(callback, delay);
        this.add(() => clearTimeout(id));
        return id;
      },
      interval(callback, delay) {
        const id = setInterval(callback, delay);
        this.add(() => clearInterval(id));
        return id;
      },
      observer(observer) {
        if (!observer || typeof observer.disconnect !== 'function') return () => {};
        return this.add(() => observer.disconnect());
      },
      async dispose() {
        if (disposed) return;
        disposed = true;
        const errors = [];
        while (cleanups.length) {
          const cleanup = cleanups.pop();
          try { await cleanup(); } catch (e) { errors.push(e); }
        }
        if (errors.length) throw errors[0];
      },
      get disposed() { return disposed; },
      get size() { return cleanups.length; }
    };
  }

  const api = { createDisposer };
  global.SGDisposer = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
