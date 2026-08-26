const { app, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

function registerStorageHandlers() {
  const DATA_FILE = path.join(app.getPath("userData"), "maktaba-data.json");

  function readStore() {
    try {
      return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    } catch (e) {
      return {};
    }
  }

  function writeStore(store) {
    const tmp = DATA_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(store), "utf8");
    fs.renameSync(tmp, DATA_FILE);
  }

  ipcMain.handle("storage-get", (event, key) => {
    const store = readStore();
    if (!Object.prototype.hasOwnProperty.call(store, key)) return null;
    return { key, value: store[key], shared: false };
  });

  ipcMain.handle("storage-set", (event, key, value) => {
    const store = readStore();
    store[key] = value;
    writeStore(store);
    return { key, value, shared: false };
  });

  ipcMain.handle("storage-delete", (event, key) => {
    const store = readStore();
    const existed = Object.prototype.hasOwnProperty.call(store, key);
    delete store[key];
    writeStore(store);
    return { key, deleted: existed, shared: false };
  });

  ipcMain.handle("storage-list", (event, prefix) => {
    const store = readStore();
    const keys = Object.keys(store).filter((k) => !prefix || k.startsWith(prefix));
    return { keys, prefix: prefix || null, shared: false };
  });

  return DATA_FILE;
}

module.exports = { registerStorageHandlers };
