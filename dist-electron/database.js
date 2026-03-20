import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from 'electron';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Path to the SQLite database
// In development, __dirname is dist-electron. We want it in the project root.
const dbPath = process.env.NODE_ENV === 'development'
    ? path.join(__dirname, '../worldbuilder.sqlite')
    : path.join(app.getPath('userData'), 'worldbuilder.sqlite');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
// Initialize tables
export function initDb() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      parentId TEXT
    );
    
    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      fields TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT,
      categoryId TEXT,
      templateId TEXT,
      templateData TEXT,
      frontmatter TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (categoryId) REFERENCES categories(id),
      FOREIGN KEY (templateId) REFERENCES templates(id)
    );
    
    CREATE TABLE IF NOT EXISTS maps (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      image TEXT NOT NULL,
      parentId TEXT,
      pins TEXT DEFAULT '[]'
    );
    
    -- Handle missing columns if updating an existing older database
  `);
    // Basic migrations for existing users
    try {
        db.prepare('ALTER TABLE articles ADD COLUMN categoryId TEXT').run();
        db.prepare('ALTER TABLE articles ADD COLUMN templateId TEXT').run();
        db.prepare('ALTER TABLE articles ADD COLUMN templateData TEXT DEFAULT "{}"').run();
        db.prepare('ALTER TABLE articles ADD COLUMN frontmatter TEXT DEFAULT "{}"').run();
    }
    catch (e) {
        // Columns already exist
    }
}
// Basic CRUD operations for Articles
export function getArticles() {
    return db.prepare('SELECT * FROM articles ORDER BY updatedAt DESC').all();
}
export function getArticleById(id) {
    return db.prepare('SELECT * FROM articles WHERE id = ?').get(id);
}
export function createArticle(article) {
    const insert = db.prepare('INSERT INTO articles (id, title, content, categoryId, templateId, templateData, frontmatter, createdAt, updatedAt) VALUES (@id, @title, @content, @categoryId, @templateId, @templateData, @frontmatter, @createdAt, @updatedAt)');
    insert.run({
        ...article,
        templateData: article.templateData || '{}',
        frontmatter: article.frontmatter || '{}'
    });
    return article;
}
export function bulkCreateArticles(articles) {
    const insert = db.prepare('INSERT INTO articles (id, title, content, categoryId, templateId, templateData, frontmatter, createdAt, updatedAt) VALUES (@id, @title, @content, @categoryId, @templateId, @templateData, @frontmatter, @createdAt, @updatedAt)');
    const insertMany = db.transaction((arts) => {
        for (const art of arts) {
            insert.run({
                ...art,
                templateData: art.templateData || '{}',
                frontmatter: art.frontmatter || '{}'
            });
        }
    });
    insertMany(articles);
    return articles.length;
}
export function updateArticle(article) {
    const update = db.prepare('UPDATE articles SET title = @title, content = @content, categoryId = @categoryId, templateId = @templateId, templateData = @templateData, frontmatter = @frontmatter, updatedAt = @updatedAt WHERE id = @id');
    update.run({
        ...article,
        templateData: article.templateData || '{}',
        frontmatter: article.frontmatter || '{}'
    });
    return article;
}
export function deleteArticle(id) {
    db.prepare('DELETE FROM articles WHERE id = ?').run(id);
}
// Category operations
export function getCategories() {
    return db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
}
export function createCategory(cat) {
    db.prepare('INSERT INTO categories (id, name, parentId) VALUES (@id, @name, @parentId)').run(cat);
    return cat;
}
export function deleteCategory(id) {
    // Option: reassign articles to null or cascading delete. We just nullify for safety.
    db.prepare('UPDATE articles SET categoryId = NULL WHERE categoryId = ?').run(id);
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
}
// Template operations
export function getTemplates() {
    return db.prepare('SELECT * FROM templates ORDER BY name ASC').all();
}
export function createTemplate(template) {
    db.prepare('INSERT INTO templates (id, name, fields) VALUES (@id, @name, @fields)').run(template);
    return template;
}
export function updateTemplate(template) {
    db.prepare('UPDATE templates SET name = @name, fields = @fields WHERE id = @id').run(template);
    return template;
}
export function deleteTemplate(id) {
    db.prepare('UPDATE articles SET templateId = NULL WHERE templateId = ?').run(id);
    db.prepare('DELETE FROM templates WHERE id = ?').run(id);
}
// Map operations
export function getMaps() {
    return db.prepare('SELECT * FROM maps ORDER BY name ASC').all();
}
export function getMapById(id) {
    return db.prepare('SELECT * FROM maps WHERE id = ?').get(id);
}
export function createMap(map) {
    const insert = db.prepare('INSERT INTO maps (id, name, image, parentId, pins) VALUES (@id, @name, @image, @parentId, @pins)');
    insert.run({
        ...map,
        pins: map.pins || '[]'
    });
    return map;
}
export function updateMap(map) {
    const update = db.prepare('UPDATE maps SET name = @name, image = @image, parentId = @parentId, pins = @pins WHERE id = @id');
    update.run({
        ...map,
        pins: map.pins || '[]'
    });
    return map;
}
export function deleteMap(id) {
    db.prepare('DELETE FROM maps WHERE id = ?').run(id);
    // Also delete child maps?
    db.prepare('DELETE FROM maps WHERE parentId = ?').run(id);
}
export default db;
