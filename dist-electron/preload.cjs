"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    ping: () => electron_1.ipcRenderer.invoke('ping'),
    getArticles: () => electron_1.ipcRenderer.invoke('getArticles'),
    getArticleById: (id) => electron_1.ipcRenderer.invoke('getArticleById', id),
    createArticle: (article) => electron_1.ipcRenderer.invoke('createArticle', article),
    updateArticle: (article) => electron_1.ipcRenderer.invoke('updateArticle', article),
    deleteArticle: (id) => electron_1.ipcRenderer.invoke('deleteArticle', id),
    importJson: () => electron_1.ipcRenderer.invoke('importJson'),
    getCategories: () => electron_1.ipcRenderer.invoke('getCategories'),
    createCategory: (cat) => electron_1.ipcRenderer.invoke('createCategory', cat),
    deleteCategory: (id) => electron_1.ipcRenderer.invoke('deleteCategory', id),
    getTemplates: () => electron_1.ipcRenderer.invoke('getTemplates'),
    createTemplate: (template) => electron_1.ipcRenderer.invoke('createTemplate', template),
    updateTemplate: (template) => electron_1.ipcRenderer.invoke('updateTemplate', template),
    deleteTemplate: (id) => electron_1.ipcRenderer.invoke('deleteTemplate', id),
    getMaps: () => electron_1.ipcRenderer.invoke('getMaps'),
    getMapById: (id) => electron_1.ipcRenderer.invoke('getMapById', id),
    createMap: (map) => electron_1.ipcRenderer.invoke('createMap', map),
    updateMap: (map) => electron_1.ipcRenderer.invoke('updateMap', map),
    deleteMap: (id) => electron_1.ipcRenderer.invoke('deleteMap', id),
});
