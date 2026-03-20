import { Voy } from 'voy-search';
import type { Article } from '../types/electron';

class SemanticSearch {
  private worker: Worker;
  private voy: Voy | null = null;
  private indexStore: Map<string, string> = new Map(); // id -> text mapping
  private isReady = false;
  private resolveReady: (() => void) | null = null;

  // Use a map to track pending embedding requests
  private pendingEmbeddings: Map<string, { resolve: (res: any) => void; reject: (err: any) => void }> = new Map();

  constructor() {
    this.worker = new Worker(new URL('../workers/embedding.worker.ts', import.meta.url), {
      type: 'module',
    });

    this.worker.addEventListener('message', (event) => {
      const { id, type, embedding, error } = event.data;

      if (type === 'ready') {
        this.isReady = true;
        if (this.resolveReady) this.resolveReady();
      } else if (type === 'result' && id) {
        const promise = this.pendingEmbeddings.get(id);
        if (promise) {
          promise.resolve(embedding);
          this.pendingEmbeddings.delete(id);
        }
      } else if (type === 'error' && id) {
        const promise = this.pendingEmbeddings.get(id);
        if (promise) {
          promise.reject(error);
          this.pendingEmbeddings.delete(id);
        }
      } else if (type === 'progress') {
        // console.log('Loading AI model:', progress);
      }
    });

    // Request worker initialization
    this.worker.postMessage({ type: 'init' });
    
    // Initialize Voy
    // @ts-ignore (voy-search types might be slightly incomplete)
    this.voy = new Voy();
  }

  async waitForReady() {
    if (this.isReady) return;
    return new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });
  }

  async getEmbedding(text: string): Promise<number[]> {
    await this.waitForReady();
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      this.pendingEmbeddings.set(id, { resolve, reject });
      this.worker.postMessage({ id, type: 'embed', text });
    });
  }

  async indexArticles(articles: Article[]) {
    if (!this.voy) return;
    
    // Process in batches or one by one to not freeze main thread via message passing overhead
    const data = [];
    for (const article of articles) {
      if (!article.content || article.content.trim() === '') continue;
      
      const textToEmbed = `${article.title}\n${article.content.substring(0, 500)}`; // limit embedding text size
      
      try {
        const embedding = await this.getEmbedding(textToEmbed);
        data.push({
          id: article.id,
          title: article.title,
          url: '', // voyager requirement
          embeddings: embedding
        });
        this.indexStore.set(article.id, article.title);
      } catch (err) {
        console.error(`Failed to embed article ${article.title}:`, err);
      }
    }

    if (data.length > 0) {
      try {
        console.log(`Indexing ${data.length} articles into Voy...`);
        // The add operation requires specific format. Voy takes 'embeddings' array or Resource array
        // We recreate Voy instance with the initial data or add to it.
        // Voy takes data on initialization or via .add()
        /* @ts-ignore */
        this.voy.add({ embeddings: data });
      } catch (e) {
         console.error("Voy Add Error (Serialization issue?): ", e);
      }
    }
  }

  async search(query: string, limit = 3): Promise<Array<{id: string, title: string, score: number}>> {
    const embedding = await this.getEmbedding(query);
    if (!this.voy || !embedding) return [];

    try {
      /* @ts-ignore */
      const results = this.voy.search(Float32Array.from(embedding), limit);
      // Voy returns { neighbors: [ { id, title, default_metadata ... } ] }
      if (results && results.neighbors) {
          // Voy returns items and distances
          return results.neighbors.map((r: any, idx: number) => ({
             id: r.id,
             title: r.title || this.indexStore.get(r.id) || 'Unknown Article',
             score: (results as any).distances?.[idx] || 0
          }));
      }
      return [];
    } catch (e) {
       console.error("Voy Search Error: ", e);
       return [];
    }
  }
}

export const semanticSearch = new SemanticSearch();
