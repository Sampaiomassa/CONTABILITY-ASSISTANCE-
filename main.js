const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

const NOME_ARQUIVO_REDE = 'dados_contabilidade.json';

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'Assistente Contábil',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ── Sincronização via pasta de rede compartilhada ──────────────────────────
ipcMain.handle('rede:escolherPasta', async () => {
  const res = await dialog.showOpenDialog({ properties: ['openDirectory', 'createDirectory'] });
  if (res.canceled || !res.filePaths.length) return null;
  return res.filePaths[0];
});

ipcMain.handle('rede:stat', async (_e, pasta) => {
  try {
    const st = fs.statSync(path.join(pasta, NOME_ARQUIVO_REDE));
    return { existe: true, mtimeMs: st.mtimeMs };
  } catch (err) {
    return { existe: false };
  }
});

ipcMain.handle('rede:ler', async (_e, pasta) => {
  try {
    const conteudo = fs.readFileSync(path.join(pasta, NOME_ARQUIVO_REDE), 'utf-8');
    return { ok: true, conteudo };
  } catch (err) {
    return { ok: false, erro: err.message };
  }
});

ipcMain.handle('rede:escrever', async (_e, pasta, conteudo) => {
  try {
    const destino = path.join(pasta, NOME_ARQUIVO_REDE);
    const tmp = destino + '.tmp-' + process.pid;
    fs.writeFileSync(tmp, conteudo, 'utf-8');
    fs.renameSync(tmp, destino);
    return { ok: true };
  } catch (err) {
    return { ok: false, erro: err.message };
  }
});
