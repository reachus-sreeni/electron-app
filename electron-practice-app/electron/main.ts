import { app, BrowserWindow, ipcMain } from "electron";
import * as path from "path";

const isDev = !app.isPackaged;
let win: BrowserWindow | null = null;

function createWindow(): void {
  win = new BrowserWindow({
    width: 540,
    height: 780,
    frame: false,
    backgroundColor: "#0b0f17",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
    },
  });

  if (isDev) {
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  win.on("closed", () => { win = null; });
}

// ── window control IPC ────────────────────────────────────────────────────
ipcMain.on("window-minimize", () => win?.minimize());
ipcMain.on("window-close",    () => win?.close());
ipcMain.on("window-resize",   (_event, width: number, height: number) => {
  win?.setSize(width, height);
  win?.center();
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
