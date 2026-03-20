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

// Define models
export interface Article {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  templateId: string | null;
  templateData: string; // JSON string of custom fields
  frontmatter: string; // JSON string of frontmatter properties
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
}

export interface Template {
  id: string;
  name: string;
  fields: string; // JSON array of field definitions: { name: string, type: 'text'|'number'|'longtext' }
}

export interface WorldMap {
  id: string;
  name: string;
  image: string; // Data URL of the image
  parentId: string | null;
  pins: string; // JSON string of MapPin[]
}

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
  } catch (e) {
    // Columns already exist
  }
}

// Basic CRUD operations for Articles
export function getArticles(): Article[] {
  return db.prepare('SELECT * FROM articles ORDER BY updatedAt DESC').all() as Article[];
}

export function getArticleById(id: string): Article | undefined {
  return db.prepare('SELECT * FROM articles WHERE id = ?').get(id) as Article | undefined;
}

export function createArticle(article: Article): Article {
  const insert = db.prepare('INSERT INTO articles (id, title, content, categoryId, templateId, templateData, frontmatter, createdAt, updatedAt) VALUES (@id, @title, @content, @categoryId, @templateId, @templateData, @frontmatter, @createdAt, @updatedAt)');
  insert.run({
    ...article,
    templateData: article.templateData || '{}',
    frontmatter: article.frontmatter || '{}'
  });
  return article;
}

export function bulkCreateArticles(articles: Article[]): number {
  const insert = db.prepare('INSERT INTO articles (id, title, content, categoryId, templateId, templateData, frontmatter, createdAt, updatedAt) VALUES (@id, @title, @content, @categoryId, @templateId, @templateData, @frontmatter, @createdAt, @updatedAt)');
  const insertMany = db.transaction((arts: Article[]) => {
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

export function updateArticle(article: Article): Article {
  const update = db.prepare('UPDATE articles SET title = @title, content = @content, categoryId = @categoryId, templateId = @templateId, templateData = @templateData, frontmatter = @frontmatter, updatedAt = @updatedAt WHERE id = @id');
  update.run({
   ...article,
   templateData: article.templateData || '{}',
   frontmatter: article.frontmatter || '{}'
  });
  return article;
}

export function deleteArticle(id: string) {
  db.prepare('DELETE FROM articles WHERE id = ?').run(id);
}

// Category operations
export function getCategories(): Category[] {
  return db.prepare('SELECT * FROM categories ORDER BY name ASC').all() as Category[];
}

export function createCategory(cat: Category): Category {
  db.prepare('INSERT INTO categories (id, name, parentId) VALUES (@id, @name, @parentId)').run(cat);
  return cat;
}

export function deleteCategory(id: string) {
  // Option: reassign articles to null or cascading delete. We just nullify for safety.
  db.prepare('UPDATE articles SET categoryId = NULL WHERE categoryId = ?').run(id);
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
}

// Template operations
export function getTemplates(): Template[] {
  return db.prepare('SELECT * FROM templates ORDER BY name ASC').all() as Template[];
}

export function createTemplate(template: Template): Template {
  db.prepare('INSERT INTO templates (id, name, fields) VALUES (@id, @name, @fields)').run(template);
  return template;
}

export function updateTemplate(template: Template): Template {
  db.prepare('UPDATE templates SET name = @name, fields = @fields WHERE id = @id').run(template);
  return template;
}

export function deleteTemplate(id: string) {
  db.prepare('UPDATE articles SET templateId = NULL WHERE templateId = ?').run(id);
  db.prepare('DELETE FROM templates WHERE id = ?').run(id);
}

// Map operations
export function getMaps(): WorldMap[] {
  return db.prepare('SELECT * FROM maps ORDER BY name ASC').all() as WorldMap[];
}

export function getMapById(id: string): WorldMap | undefined {
  return db.prepare('SELECT * FROM maps WHERE id = ?').get(id) as WorldMap | undefined;
}

export function createMap(map: WorldMap): WorldMap {
  const insert = db.prepare('INSERT INTO maps (id, name, image, parentId, pins) VALUES (@id, @name, @image, @parentId, @pins)');
  insert.run({
    ...map,
    pins: map.pins || '[]'
  });
  return map;
}

export function updateMap(map: WorldMap): WorldMap {
  const update = db.prepare('UPDATE maps SET name = @name, image = @image, parentId = @parentId, pins = @pins WHERE id = @id');
  update.run({
    ...map,
    pins: map.pins || '[]'
  });
  return map;
}

export function deleteMap(id: string) {
  db.prepare('DELETE FROM maps WHERE id = ?').run(id);
  // Also delete child maps?
  db.prepare('DELETE FROM maps WHERE parentId = ?').run(id);
}

export default db;
