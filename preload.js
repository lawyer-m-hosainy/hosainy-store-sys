const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("storage", {
  get: (key, shared) => ipcRenderer.invoke("storage-get", key),
  set: (key, value, shared) => ipcRenderer.invoke("storage-set", key, value),
  delete: (key, shared) => ipcRenderer.invoke("storage-delete", key),
  list: (prefix, shared) => ipcRenderer.invoke("storage-list", prefix),
});
