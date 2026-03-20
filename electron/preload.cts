import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  ping: () => ipcRenderer.invoke('ping'),
  getArticles: () => ipcRenderer.invoke('getArticles'),
  getArticleById: (id: string) => ipcRenderer.invoke('getArticleById', id),
  createArticle: (article: any) => ipcRenderer.invoke('createArticle', article),
  updateArticle: (article: any) => ipcRenderer.invoke('updateArticle', article),
  deleteArticle: (id: string) => ipcRenderer.invoke('deleteArticle', id),
  importJson: () => ipcRenderer.invoke('importJson'),

  getCategories: () => ipcRenderer.invoke('getCategories'),
  createCategory: (cat: any) => ipcRenderer.invoke('createCategory', cat),
  deleteCategory: (id: string) => ipcRenderer.invoke('deleteCategory', id),

  getTemplates: () => ipcRenderer.invoke('getTemplates'),
  createTemplate: (template: any) => ipcRenderer.invoke('createTemplate', template),
  updateTemplate: (template: any) => ipcRenderer.invoke('updateTemplate', template),
  deleteTemplate: (id: string) => ipcRenderer.invoke('deleteTemplate', id),

  getMaps: () => ipcRenderer.invoke('getMaps'),
  getMapById: (id: string) => ipcRenderer.invoke('getMapById', id),
  createMap: (map: any) => ipcRenderer.invoke('createMap', map),
  updateMap: (map: any) => ipcRenderer.invoke('updateMap', map),
  deleteMap: (id: string) => ipcRenderer.invoke('deleteMap', id),
});

