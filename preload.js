const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('redeAPI', {
  disponivel: true,
  escolherPasta: () => ipcRenderer.invoke('rede:escolherPasta'),
  stat: (pasta) => ipcRenderer.invoke('rede:stat', pasta),
  ler: (pasta) => ipcRenderer.invoke('rede:ler', pasta),
  escrever: (pasta, conteudo) => ipcRenderer.invoke('rede:escrever', pasta, conteudo)
});
