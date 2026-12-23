class LocalStore {
  DB_NAME = "pvz-edu-db";
  DB_VER = 1;
  _db = null;
  _idb = false;
  _memStats = [];
  _memKV = {};
  ready;
  _lsGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  _lsSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
    }
  }
  _lsRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
    }
  }
  constructor() {
    this.ready = this.init();
  }
  init() {
    this.ready = new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          resolve(this);
        }
      };
      try {
        if (typeof window === "undefined" || !window.indexedDB) {
          finish();
          return;
        }
        const req = indexedDB.open(this.DB_NAME, this.DB_VER);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("stats")) {
            const st = db.createObjectStore("stats", { keyPath: "id", autoIncrement: true });
            st.createIndex("time", "time");
            st.createIndex("kp", "kp");
            st.createIndex("subject", "subject");
          }
          if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv", { keyPath: "key" });
        };
        req.onsuccess = () => {
          this._db = req.result;
          this._idb = true;
          this._db.onversionchange = () => {
            try {
              this._db?.close();
            } catch {
            }
          };
          finish();
        };
        req.onerror = () => {
          console.warn("IndexedDB \u6253\u5F00\u5931\u8D25\uFF0C\u6539\u7528 localStorage \u5B58\u50A8", req.error);
          finish();
        };
        req.onblocked = () => {
          console.warn("IndexedDB \u88AB\u5176\u4ED6\u9875\u9762\u5360\u7528\uFF0C\u6682\u7528 localStorage \u5B58\u50A8");
          finish();
        };
      } catch (error) {
        console.warn("IndexedDB \u4E0D\u53EF\u7528\uFF0C\u6539\u7528 localStorage \u5B58\u50A8", error);
        finish();
      }
    });
    return this.ready;
  }
  usingIDB() {
    return this._idb && !!this._db;
  }
  request(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async loadStats() {
    if (this.usingIDB()) {
      try {
        const store = this._db.transaction("stats", "readonly").objectStore("stats");
        return await this.request(store.getAll()) || [];
      } catch (error) {
        console.warn("\u8BFB\u53D6 IndexedDB \u7EDF\u8BA1\u5931\u8D25", error);
        return [];
      }
    }
    try {
      const raw = this._lsGet("pvzEduStats");
      if (raw) return JSON.parse(raw) || [];
    } catch {
    }
    return this._memStats.slice();
  }
  async addStat(rec) {
    if (this.usingIDB()) {
      return new Promise((resolve, reject) => {
        try {
          const tx = this._db.transaction("stats", "readwrite");
          tx.objectStore("stats").add(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
          tx.onabort = () => reject(tx.error);
        } catch (error) {
          reject(error);
        }
      });
    }
    this._memStats.push(rec);
    if (this._memStats.length > 2e3) this._memStats = this._memStats.slice(-2e3);
    try {
      this._lsSet("pvzEduStats", JSON.stringify(this._memStats));
    } catch {
    }
  }
  async clearStats() {
    this._memStats = [];
    this._lsRemove("pvzEduStats");
    if (this.usingIDB()) {
      await new Promise((resolve, reject) => {
        try {
          const tx = this._db.transaction("stats", "readwrite");
          tx.objectStore("stats").clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (error) {
          reject(error);
        }
      });
    }
  }
  async getKV(key) {
    if (this.usingIDB()) {
      try {
        const store = this._db.transaction("kv", "readonly").objectStore("kv");
        const row = await this.request(store.get(key));
        return row ? row.value : null;
      } catch (error) {
        console.warn("\u8BFB\u53D6 IndexedDB \u914D\u7F6E\u5931\u8D25", key, error);
        return null;
      }
    }
    try {
      const raw = this._lsGet("pvzEduKV:" + key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    return this._memKV[key] !== void 0 ? this._memKV[key] : null;
  }
  async setKV(key, value) {
    this._memKV[key] = value;
    if (this.usingIDB()) {
      return new Promise((resolve, reject) => {
        try {
          const tx = this._db.transaction("kv", "readwrite");
          tx.objectStore("kv").put({ key, value });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (error) {
          reject(error);
        }
      });
    }
    try {
      this._lsSet("pvzEduKV:" + key, JSON.stringify(value));
    } catch {
    }
  }
  async removeKV(key) {
    delete this._memKV[key];
    if (this.usingIDB()) {
      return new Promise((resolve, reject) => {
        try {
          const tx = this._db.transaction("kv", "readwrite");
          tx.objectStore("kv").delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (error) {
          reject(error);
        }
      });
    }
    this._lsRemove("pvzEduKV:" + key);
  }
}
const localDB = new LocalStore();
export {
  LocalStore,
  localDB
};
