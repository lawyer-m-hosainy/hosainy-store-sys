const { app, BrowserWindow } = require("electron");
const path = require("path");
const { registerStorageHandlers } = require("./storage-handlers.js");

registerStorageHandlers();

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: "برنامج حسابات المكتبة",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, "dist", "index.html"));

  win.webContents.on("did-finish-load", () => {
    console.log("[maktaba] تم تحميل البرنامج بنجاح.");
  });
  win.webContents.on("did-fail-load", (event, errorCode, errorDescription) => {
    console.error("[maktaba] فشل تحميل الصفحة:", errorCode, errorDescription);
  });
  win.webContents.on("console-message", (event, level, message, line, sourceId) => {
    if (level >= 2) console.error("[renderer]", message, `(${sourceId}:${line})`);
  });
  win.webContents.on("render-process-gone", (event, details) => {
    console.error("[maktaba] توقفت نافذة البرنامج بشكل غير متوقع:", details.reason);
  });
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
