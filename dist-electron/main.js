import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb, getArticles, getArticleById, createArticle, updateArticle, deleteArticle, bulkCreateArticles, getCategories, createCategory, deleteCategory, getTemplates, createTemplate, updateTemplate, deleteTemplate, getMaps, getMapById, createMap, updateMap, deleteMap } from './database.js';
import * as fs from 'fs';
import * as crypto from 'crypto';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let mainWindow = null;
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hiddenInset', // Good for dark mode aesthetic on Mac
    });
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        // mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
app.whenReady().then(() => {
    initDb();
    createWindow();
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
// Database handlers
ipcMain.handle('getArticles', () => getArticles());
ipcMain.handle('getArticleById', (_, id) => getArticleById(id));
ipcMain.handle('createArticle', (_, article) => createArticle(article));
ipcMain.handle('updateArticle', (_, article) => updateArticle(article));
ipcMain.handle('deleteArticle', (_, id) => deleteArticle(id));
// Categories
ipcMain.handle('getCategories', () => getCategories());
ipcMain.handle('createCategory', (_, category) => createCategory(category));
ipcMain.handle('deleteCategory', (_, id) => deleteCategory(id));
// Templates
ipcMain.handle('getTemplates', () => getTemplates());
ipcMain.handle('createTemplate', (_, template) => createTemplate(template));
ipcMain.handle('updateTemplate', (_, template) => updateTemplate(template));
ipcMain.handle('deleteTemplate', (_, id) => deleteTemplate(id));
// Maps
ipcMain.handle('getMaps', () => getMaps());
ipcMain.handle('getMapById', (_, id) => getMapById(id));
ipcMain.handle('createMap', (_, map) => createMap(map));
ipcMain.handle('updateMap', (_, map) => updateMap(map));
ipcMain.handle('deleteMap', (_, id) => deleteMap(id));
// Bulk JSON Import
ipcMain.handle('importJson', async () => {
    if (!mainWindow)
        return { success: false, error: 'No main window' };
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
        title: 'Import JSON Data',
        filters: [{ name: 'JSON Files', extensions: ['json'] }],
        properties: ['openFile']
    });
    if (canceled || filePaths.length === 0) {
        return { success: true, count: 0 };
    }
    try {
        const rawData = fs.readFileSync(filePaths[0], 'utf-8');
        const parsed = JSON.parse(rawData);
        // Validate that it's an array of objects
        if (!Array.isArray(parsed)) {
            return { success: false, error: 'JSON MUST contain an array of objects: [{ title: "..", content: ".." }]' };
        }
        const now = new Date().toISOString();
        const formattedArticles = parsed.map(item => ({
            id: crypto.randomUUID(),
            title: item.title || 'Imported Article',
            content: item.content || '',
            categoryId: null,
            templateId: null,
            templateData: '{}',
            frontmatter: '{}',
            createdAt: now,
            updatedAt: now
        }));
        const count = bulkCreateArticles(formattedArticles);
        return { success: true, count };
    }
    catch (error) {
        console.error('Failed to import JSON:', error);
        return { success: false, error: String(error) };
    }
});
