import { useState, useEffect } from 'react';
import { HomeDashboard } from './components/HomeDashboard';
import { StudioLayout } from './components/StudioLayout';
import { CommandPalette } from './components/CommandPalette';
import type { Article } from './types/electron';
import { semanticSearch } from './services/semanticSearch';

export type ViewType = 'article' | 'graph' | 'map' | 'templates' | 'timeline' | 'whiteboard' | 'tutorial';

export interface Tab {
  id: string;
  type: ViewType;
  title: string;
}

function genId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function App() {
  const [screen, setScreen] = useState<'home' | 'studio'>('home');
  const [articles, setArticles] = useState<Article[]>([]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [editingIds, setEditingIds] = useState<Set<string>>(new Set());

  // ── Data ────────────────────────────────────────────────────
  const loadArticles = async () => {
    if (!window.electronAPI) return;
    const loaded = await window.electronAPI.getArticles();
    setArticles(loaded);
    semanticSearch.indexArticles(loaded);
  };

  useEffect(() => { loadArticles(); }, []);

  // ── Tabs ────────────────────────────────────────────────────
  const openTab = (type: ViewType, id: string, title: string) => {
    setScreen('studio');
    setTabs(prev => {
      if (prev.find(t => t.id === id)) return prev;
      return [...prev, { id, type, title }];
    });
    setActiveTabId(id);
  };

  const closeTab = (id: string) => {
    setTabs(prev => {
      const idx = prev.findIndex(t => t.id === id);
      const next = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        setActiveTabId(next.length > 0 ? next[Math.max(0, idx - 1)].id : null);
      }
      return next;
    });
    setEditingIds(prev => { const s = new Set(prev); s.delete(id); return s; });
  };

  // ── Articles ────────────────────────────────────────────────
  const createArticle = async (categoryId?: string) => {
    if (!window.electronAPI) return;
    const now = new Date().toISOString();
    const article: Article = {
      id: genId(), title: '', content: '',
      categoryId: categoryId ?? null,
      templateId: null, templateData: '{}', frontmatter: '{}',
      createdAt: now, updatedAt: now,
    };
    await window.electronAPI.createArticle(article);
    // Reload articles then immediately put new one in editing mode
    const loaded = await window.electronAPI.getArticles();
    setArticles(loaded);
    semanticSearch.indexArticles(loaded);
    // Mark as editing BEFORE setting the tab so renderContent sees it
    setEditingIds(prev => new Set([...prev, article.id]));
    setTabs(prev => [...prev.filter(t => t.id !== article.id), { id: article.id, type: 'article', title: 'Untitled' }]);
    setActiveTabId(article.id);
    setScreen('studio');
  };

  const saveArticle = async (updated: Article) => {
    if (!window.electronAPI) return;
    await window.electronAPI.updateArticle(updated);
    await loadArticles();
    const title = updated.title || 'Untitled';
    setTabs(prev => prev.map(t => t.id === updated.id ? { ...t, title } : t));
  };

  const deleteArticle = async (id: string) => {
    if (!window.electronAPI) return;
    await window.electronAPI.deleteArticle(id);
    await loadArticles();
    closeTab(id);
  };

  const setEditMode = (id: string, editing: boolean) => {
    setEditingIds(prev => {
      const s = new Set(prev);
      editing ? s.add(id) : s.delete(id);
      return s;
    });
  };

  const importJson = async () => {
    if (!window.electronAPI) return;
    const res = await window.electronAPI.importJson();
    if (res.success && res.count) {
      await loadArticles();
      alert(`Imported ${res.count} articles.`);
    } else if (res.error) alert(`Import failed: ${res.error}`);
  };

  const navigateToArticle = (id: string) => {
    const a = articles.find(art => art.id === id);
    if (a) openTab('article', id, a.title || 'Untitled');
  };

  // ── Render ──────────────────────────────────────────────────
  if (screen === 'home') {
    return (
      <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
        <HomeDashboard
          onEnter={() => setScreen('studio')}
          onOpenFeature={(feature) => {
            if (feature === 'lore') createArticle();
            else if (feature === 'map') openTab('map', 'map-view', 'World Map');
            else if (feature === 'graph') openTab('graph', 'graph-view', 'Knowledge Graph');
            else if (feature === 'timeline') openTab('timeline', 'timeline-view', 'Chronicles');
            else if (feature === 'board') openTab('whiteboard', 'whiteboard-view', 'Concept Board');
          }}
        />
        <CommandPalette articles={articles} onSelectArticle={navigateToArticle} />
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <StudioLayout
        articles={articles}
        tabs={tabs}
        activeTabId={activeTabId}
        editingArticles={editingIds}
        onSelectTab={setActiveTabId}
        onCloseTab={closeTab}
        onNewArticle={createArticle}
        onSelectArticle={navigateToArticle}
        onSaveArticle={saveArticle}
        onDeleteArticle={deleteArticle}
        onSetEditMode={setEditMode}
        onOpenTab={openTab}
        onImportJson={importJson}
        onGoHome={() => setScreen('home')}
        onReloadArticles={loadArticles}
      />
      <CommandPalette articles={articles} onSelectArticle={navigateToArticle} />
    </div>
  );
}

export default App;