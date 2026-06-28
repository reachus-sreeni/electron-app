// Empty for now \u2014 contextIsolation is on, so anything the renderer needs
// from the OS/Node side (e.g. native mic device access, local SQLite history)
// gets exposed here via contextBridge.exposeInMainWorld(), not by turning
// nodeIntegration on. The renderer keeps talking to the backend exclusively
// through src/backendClient.ts.
