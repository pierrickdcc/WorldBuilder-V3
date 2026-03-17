import { pipeline, env } from '@huggingface/transformers';

// Skip local check and use remote CDN if not bundled
env.allowLocalModels = false;

// Singleton pattern for the embedding pipeline
class PipelineSingleton {
  static task = 'feature-extraction';
  static model = 'Xenova/all-MiniLM-L6-v2';
  static instance: any = null;

  static async getInstance(progress_callback: any) {
    if (this.instance === null) {
      this.instance = await pipeline(this.task as any, this.model, { progress_callback });
    }
    return this.instance;
  }
}

// Listen for messages from the main thread
self.addEventListener('message', async (event) => {
  const { id, text, type } = event.data;

  if (type === 'init') {
    try {
      await PipelineSingleton.getInstance((x: any) => {
        self.postMessage({ type: 'progress', progress: x });
      });
      self.postMessage({ type: 'ready' });
    } catch (err) {
      console.error('Error initializing pipeline', err);
      self.postMessage({ type: 'error', error: String(err) });
    }
  } else if (type === 'embed') {
    try {
      const extractor = await PipelineSingleton.getInstance((_x: any) => {});
      // Generate embeddings
      const output = await extractor(text, { pooling: 'mean', normalize: true });
      // Output is a Tensor, we need to extract the underlying Float32Array
      const embedding = Array.from(output.data);
      
      // Because of cloning constraints in Workers, it's safer to send a pure array
      self.postMessage({ id, type: 'result', embedding });
    } catch (err) {
      console.error('Error generating embedding', err);
      self.postMessage({ id, type: 'error', error: String(err) });
    }
  }
});
