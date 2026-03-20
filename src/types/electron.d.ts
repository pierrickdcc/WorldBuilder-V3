export interface Article {
  id: string;
  title: string;
  content: string;
  categoryId: string | null;
  templateId: string | null;
  templateData: string;
  frontmatter: string; // JSON string of key-value pairs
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
  fields: string; 
}

export interface WorldMap {
  id: string;
  name: string;
  image: string;
  parentId: string | null;
  pins: string;
}

export interface IElectronAPI {
  ping: () => Promise<string>;
  getArticles: () => Promise<Article[]>;
  getArticleById: (id: string) => Promise<Article | undefined>;
  createArticle: (article: Article) => Promise<Article>;
  updateArticle: (article: Article) => Promise<Article>;
  deleteArticle: (id: string) => Promise<void>;
  importJson: () => Promise<{ success: boolean; count?: number; error?: string }>;
  
  getCategories: () => Promise<Category[]>;
  createCategory: (cat: Category) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;

  getTemplates: () => Promise<Template[]>;
  createTemplate: (template: Template) => Promise<Template>;
  updateTemplate: (template: Template) => Promise<Template>;
  deleteTemplate: (id: string) => Promise<void>;
  
  getMaps: () => Promise<WorldMap[]>;
  getMapById: (id: string) => Promise<WorldMap | undefined>;
  createMap: (map: WorldMap) => Promise<WorldMap>;
  updateMap: (map: WorldMap) => Promise<WorldMap>;
  deleteMap: (id: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
