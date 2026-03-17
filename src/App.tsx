import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { ArticleViewer } from './components/ArticleViewer';
import { NetworkView } from './components/NetworkView';
import { TemplateEditor } from './components/TemplateEditor';
import { MapView } from './components/MapView';
import { CommandPalette } from './components/CommandPalette';
import type { Article } from './types/electron';
import { semanticSearch } from './services/semanticSearch';

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticleId, setSelectedArticleId] = useState<string | undefined>();
  const [isGraphOpen, setIsGraphOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    if (window.electronAPI) {
      const loaded = await window.electronAPI.getArticles();
      setArticles(loaded);
      semanticSearch.indexArticles(loaded); // Index the loaded articles
      if (loaded.length > 0 && !selectedArticleId) {
        setSelectedArticleId(loaded[0].id);
      }
    }
  };

  const selectedArticle = articles.find((a) => a.id === selectedArticleId);

  const navigateToArticle = (id: string) => {
    setSelectedArticleId(id);
    setIsGraphOpen(false);
    setIsTemplatesOpen(false);
    setIsMapOpen(false);
    setIsEditing(false); // Open in read mode
  };

  const handleNewArticle = async () => {
    const now = new Date().toISOString();
    const newArticle: Article = {
      id: crypto.randomUUID(),
      title: '',
      content: '',
      categoryId: null, // Assuming no category is selected by default for a new article
      templateId: null,
      templateData: '{}',
      createdAt: now,
      updatedAt: now
    };
    if (window.electronAPI) {
      await window.electronAPI.createArticle(newArticle);
      await loadArticles();
      setSelectedArticleId(newArticle.id);
      setIsGraphOpen(false);
      setIsTemplatesOpen(false);
      setIsMapOpen(false);
      setIsEditing(true); // New articles open directly in edit mode
    }
  };

  const handleSaveArticle = async (updated: Article) => {
    if (window.electronAPI) {
      await window.electronAPI.updateArticle(updated);
      await loadArticles(); // Refresh list to update titles/dates
    }
  };

  const handleImportJson = async () => {
    if (window.electronAPI) {
      const res = await window.electronAPI.importJson();
      if (res.success && res.count && res.count > 0) {
        alert(`Successfully imported ${res.count} articles! Background indexing will begin.`);
        await loadArticles(); // Will reload and trigger indexArticles inherently
      } else if (res.error) {
        alert(`Error importing JSON: ${res.error}`);
      }
    }
  };

  return (
    <div className="app-container">
      <CommandPalette 
        articles={articles} 
        onSelectArticle={navigateToArticle} 
      />
      <Sidebar 
        articles={articles}
        selectedArticleId={selectedArticleId}
        onSelectArticle={navigateToArticle}
        onNewArticle={handleNewArticle}
        onOpenGraph={() => { setIsGraphOpen(true); setIsTemplatesOpen(false); setIsMapOpen(false); }}
        onImportJson={handleImportJson}
        onOpenTemplates={() => { setIsTemplatesOpen(true); setIsGraphOpen(false); setIsMapOpen(false); }}
        onOpenMap={() => { setIsMapOpen(true); setIsGraphOpen(false); setIsTemplatesOpen(false); }}
      />
      <div style={{ flex: 1, position: 'relative' }}>
        {isTemplatesOpen ? (
          <TemplateEditor onClose={() => setIsTemplatesOpen(false)} />
        ) : isMapOpen ? (
          <MapView 
            articles={articles}
            onSelectArticle={(id) => {
              setSelectedArticleId(id);
              setIsMapOpen(false);
            }}
          />
        ) : isGraphOpen ? (
          <NetworkView 
            articles={articles} 
            onNodeClick={(id) => {
              setSelectedArticleId(id);
              setIsGraphOpen(false);
            }} 
          />
        ) : selectedArticle ? (
          isEditing ? (
            <Editor 
              key={selectedArticle.id} 
              article={selectedArticle} 
              onSave={(updated) => {
                handleSaveArticle(updated);
              }}
              onBack={() => setIsEditing(false)}
            />
          ) : (
            <ArticleViewer
              key={selectedArticle.id}
              article={selectedArticle}
              onEdit={() => setIsEditing(true)}
            />
          )
        ) : (
          <div style={{ 
            display: 'flex', 
            height: '100%', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'var(--text-muted)'
          }}>
            Select an article or create a new one to start writing.
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
