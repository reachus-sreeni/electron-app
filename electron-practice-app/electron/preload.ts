import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  minimize: () => ipcRenderer.send("window-minimize"),
  close:    () => ipcRenderer.send("window-close"),
  resize:   (width: number, height: number) => ipcRenderer.send("window-resize", width, height),
});
