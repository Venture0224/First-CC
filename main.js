const { app, BrowserWindow, Tray, Menu, nativeImage, Notification, ipcMain } = require('electron');
const path = require('path');

let win = null;
let tray = null;
let isQuitting = false;

// Generate tray icon programmatically - a 16x16 orange-red circle
function createTrayIcon(text = '') {
  // Create a 32x32 canvas-like buffer (BGRA format)
  const size = 32;
  const buf = Buffer.alloc(size * size * 4);
  const cx = size / 2, cy = size / 2, r = size / 2 - 1.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (dist <= r) {
        buf[i] = 233;     // R
        buf[i + 1] = 69;  // G
        buf[i + 2] = 96;  // B
        buf[i + 3] = 255; // A
      } else {
        buf[i] = 0; buf[i + 1] = 0; buf[i + 2] = 0; buf[i + 3] = 0;
      }
    }
  }

  const img = nativeImage.createFromBuffer(buf, { width: size, height: size });
  return img.resize({ width: 16, height: 16 });
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('番茄钟 - 准备开始');

  const menu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => { if (win) win.show(); } },
    { label: '始终置顶', type: 'checkbox', checked: false, click: (item) => { if (win) win.setAlwaysOnTop(item.checked); } },
    { type: 'separator' },
    { label: '退出', click: () => { isQuitting = true; app.quit(); } }
  ]);
  tray.setContextMenu(menu);

  tray.on('click', () => {
    if (win) {
      win.isVisible() ? win.hide() : win.show();
    }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 440,
    height: 620,
    resizable: false,
    frame: true,
    autoHideMenuBar: true,
    icon: createTrayIcon(),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.setMenuBarVisibility(false);
  win.loadFile('index.html');

  // Minimize to tray instead of closing
  win.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });
}

// IPC: update tray tooltip with current timer state
ipcMain.on('timer-update', (_e, data) => {
  if (tray) {
    tray.setToolTip(`番茄钟 - ${data.time} [${data.label}]`);
  }
});

ipcMain.on('timer-finished', (_e, data) => {
  if (tray) {
    tray.setToolTip('番茄钟');
  }
  // Native notification
  if (Notification.isSupported()) {
    const n = new Notification({
      title: data.title,
      body: data.body,
      icon: createTrayIcon(),
      silent: false,
    });
    n.show();
  }
});

ipcMain.on('set-always-on-top', (_e, flag) => {
  if (win) win.setAlwaysOnTop(flag);
});

app.whenReady().then(() => {
  createWindow();
  createTray();
  app.setAppUserModelId('com.pomodoro.timer');
});

app.on('window-all-closed', () => {
  // Don't quit; keep running in tray
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('activate', () => {
  if (win) win.show();
});
