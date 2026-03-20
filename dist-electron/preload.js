import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('electronAPI', {
    ping: () => ipcRenderer.invoke('ping'),
    getArticles: () => ipcRenderer.invoke('getArticles'),
    getArticleById: (id) => ipcRenderer.invoke('getArticleById', id),
    createArticle: (article) => ipcRenderer.invoke('createArticle', article),
    updateArticle: (article) => ipcRenderer.invoke('updateArticle', article),
    deleteArticle: (id) => ipcRenderer.invoke('deleteArticle', id),
    importJson: () => ipcRenderer.invoke('importJson'),
});
