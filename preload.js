const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pomodoroAPI', {
  onTimerUpdate: (time, label) => ipcRenderer.send('timer-update', { time, label }),
  onTimerFinished: (title, body) => ipcRenderer.send('timer-finished', { title, body }),
  setAlwaysOnTop: (flag) => ipcRenderer.send('set-always-on-top', flag),
});
