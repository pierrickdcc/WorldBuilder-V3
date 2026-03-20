import { useState, useEffect } from 'react';
<<<<<<< HEAD
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { ArticleViewer } from './components/ArticleViewer';
import { NetworkView } from './components/NetworkView';
import { TemplateEditor } from './components/TemplateEditor';
import { MapView } from './components/MapView';
import { TimelineView } from './components/TimelineView';
import { WhiteboardView } from './components/WhiteboardView';
import { HomeDashboard } from './components/HomeDashboard';
import { TutorialView } from './components/TutorialView';
import { CommandPalette } from './components/CommandPalette';
import { TabBar } from './components/TabBar';
import type { TabType, Tab } from './components/TabBar';
import type { Article } from './types/electron';
import { semanticSearch } from './services/semanticSearch';
import { Panel, Group, Separator } from 'react-resizable-panels';
import { Columns } from 'lucide-react';

function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  // We'll manage two tab groups for split view functionality
  const [leftTabs, setLeftTabs] = useState<Tab[]>([]);
  const [rightTabs, setRightTabs] = useState<Tab[]>([]);
  
  // Track active tab in each group
  const [activeLeftTabId, setActiveLeftTabId] = useState<string | null>(null);
  const [activeRightTabId, setActiveRightTabId] = useState<string | null>(null);
  
  // Track which group is currently focused (left or right)
  const [focusedGroup, setFocusedGroup] = useState<'left' | 'right'>('left');
  
  // Keep track of which articles are open in edit mode vs read mode.
  // Using a set of article IDs that are currently in edit mode.
  const [editingArticles, setEditingArticles] = useState<Set<string>>(new Set());

  // Track if user has entered the studio
  const [hasEntered, setHasEntered] = useState(false);

  const generateId = () => {
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    if (window.electronAPI) {
      const loaded = await window.electronAPI.getArticles();
      setArticles(loaded);
      semanticSearch.indexArticles(loaded);
    }
  };

  const openTab = (type: TabType, id: string, title: string, forceGroup?: 'left' | 'right') => {
    // If it's already open somewhere, just focus it
    if (leftTabs.find(t => t.id === id)) {
      setActiveLeftTabId(id);
      setFocusedGroup('left');
      return;
    }
    if (rightTabs.find(t => t.id === id)) {
      setActiveRightTabId(id);
      setFocusedGroup('right');
      return;
    }

    const group = forceGroup || focusedGroup;
    
    if (group === 'left') {
      setLeftTabs(prev => [...prev, { id, type, title }]);
      setActiveLeftTabId(id);
    } else {
      setRightTabs(prev => [...prev, { id, type, title }]);
      setActiveRightTabId(id);
    }
    
    setFocusedGroup(group);
  };

  const closeTab = (id: string, group: 'left' | 'right') => {
    if (group === 'left') {
      setLeftTabs(prev => {
        const idx = prev.findIndex(t => t.id === id);
        if (idx === -1) return prev;
        const newTabs = prev.filter(t => t.id !== id);
        if (activeLeftTabId === id) {
          setActiveLeftTabId(newTabs.length > 0 ? newTabs[Math.min(idx, newTabs.length - 1)].id : null);
        }
        return newTabs;
      });
    } else {
      setRightTabs(prev => {
        const idx = prev.findIndex(t => t.id === id);
        if (idx === -1) return prev;
        const newTabs = prev.filter(t => t.id !== id);
        if (activeRightTabId === id) {
          setActiveRightTabId(newTabs.length > 0 ? newTabs[Math.min(idx, newTabs.length - 1)].id : null);
        }
        return newTabs;
      });
    }
    
    setEditingArticles(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const navigateToArticle = (id: string) => {
    const article = articles.find(a => a.id === id);
    if (article) {
      openTab('article', id, article.title || 'Untitled');
    }
  };

  const closeAllTabs = () => {
    setLeftTabs([]);
    setRightTabs([]);
    setActiveLeftTabId(null);
    setActiveRightTabId(null);
    setHasEntered(false); // Explicitly going back to the Home Dashboard
  };

  const moveToOtherGroup = (tab: Tab, currentGroup: 'left' | 'right') => {
    closeTab(tab.id, currentGroup);
    openTab(tab.type, tab.id, tab.title, currentGroup === 'left' ? 'right' : 'left');
  };

  const handleNewArticle = async (categoryId?: string) => {
    const now = new Date().toISOString();
    const newArticle: Article = {
      id: generateId(),
      title: '',
      content: '',
      categoryId: categoryId || null,
      templateId: null,
      templateData: '{}',
      frontmatter: '{}',
      createdAt: now,
      updatedAt: now
    };
    if (window.electronAPI) {
      await window.electronAPI.createArticle(newArticle);
      await loadArticles();
      
      setEditingArticles(prev => {
        const newSet = new Set(prev);
        newSet.add(newArticle.id);
        return newSet;
      });
      openTab('article', newArticle.id, 'Untitled');
    }
  };

  const setArticleEditMode = (id: string, isEditing: boolean) => {
    setEditingArticles(prev => {
      const newSet = new Set(prev);
      if (isEditing) newSet.add(id);
      else newSet.delete(id);
      return newSet;
    });
  };

  const handleSaveArticle = async (updated: Article) => {
    if (window.electronAPI) {
      await window.electronAPI.updateArticle(updated);
      await loadArticles(); // Refresh list to update titles/dates
      
      // Update tab title if changed
      setLeftTabs(prev => prev.map(t => t.id === updated.id ? { ...t, title: updated.title || 'Untitled' } : t));
      setRightTabs(prev => prev.map(t => t.id === updated.id ? { ...t, title: updated.title || 'Untitled' } : t));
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

  const renderActiveView = (activeTab: Tab | undefined, groupId: 'left' | 'right') => {
    if (!activeTab) {
      return (
        <div 
          onClick={() => setFocusedGroup(groupId)}
          style={{ 
            display: 'flex', 
            height: '100%', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: 'var(--text-muted)',
            backgroundColor: focusedGroup === groupId ? 'rgba(99, 102, 241, 0.03)' : 'transparent',
            cursor: 'pointer'
          }}
        >
          Select an article or view to open here.
        </div>
      );
    }

    if (activeTab.type === 'templates') {
      return <TemplateEditor onClose={() => closeTab(activeTab.id, groupId)} />;
    }
    
    if (activeTab.type === 'map') {
      return <MapView articles={articles} onSelectArticle={navigateToArticle} />;
    }

    if (activeTab.type === 'timeline') {
      return <TimelineView articles={articles} onSelectArticle={navigateToArticle} />;
    }

    if (activeTab.type === 'whiteboard') {
      return <WhiteboardView articles={articles} onSelectArticle={navigateToArticle} onNewArticle={handleNewArticle} />;
    }
    
    if (activeTab.type === 'tutorial') {
      return <TutorialView />;
    }
    
    if (activeTab.type === 'graph') {
      return <NetworkView articles={articles} onNodeClick={navigateToArticle} />;
    }

    if (activeTab.type === 'article') {
      const article = articles.find(a => a.id === activeTab.id);
      if (!article) return <div>Article not found</div>;
      
      const isEditingThis = editingArticles.has(article.id);
      
      return isEditingThis ? (
        <Editor 
          key={article.id} 
          article={article} 
          onSave={handleSaveArticle}
          onBack={() => setArticleEditMode(article.id, false)}
        />
      ) : (
        <ArticleViewer
          key={article.id}
          article={article}
          onEdit={() => setArticleEditMode(article.id, true)}
        />
      );
    }
    return null;
  };
  
  const activeLeftTab = leftTabs.find(t => t.id === activeLeftTabId);
  const activeRightTab = rightTabs.find(t => t.id === activeRightTabId);
  const isSplitPane = rightTabs.length > 0;

  if (!hasEntered && leftTabs.length === 0 && rightTabs.length === 0) {
    return (
      <>
        <div className="titlebar-drag-region"></div>
        <div className="app-container" style={{ paddingTop: 0 }}>
          <HomeDashboard
            onEnter={() => setHasEntered(true)}
          />
          <CommandPalette
            articles={articles}
            onSelectArticle={navigateToArticle}
          />
        </div>
      </>
=======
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
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
    );
  }

  return (
<<<<<<< HEAD
    <>
      <div className="titlebar-drag-region"></div>
      <div className="app-container" style={{ paddingTop: '32px' }}>
        <CommandPalette
        articles={articles} 
        onSelectArticle={navigateToArticle} 
      />
      <Sidebar 
        articles={articles}
        // determine the actively viewed article based on focused group
        selectedArticleId={(focusedGroup === 'left' ? activeLeftTab : activeRightTab)?.type === 'article' ? (focusedGroup === 'left' ? activeLeftTab : activeRightTab)?.id : undefined}
        onSelectArticle={navigateToArticle}
        onNewArticle={handleNewArticle}
        onOpenGraph={() => openTab('graph', 'graph-view', 'Network Graph')}
        onImportJson={handleImportJson}
        onOpenTemplates={() => openTab('templates', 'template-editor', 'Templates')}
        onOpenMap={() => openTab('map', 'map-view', 'World Map')}
        onOpenTimeline={() => openTab('timeline', 'timeline-view', 'Chronicles')}
        onOpenWhiteboard={() => openTab('whiteboard', 'whiteboard-view', 'Concept Board')}
        onOpenTutorial={() => openTab('tutorial', 'tutorial-view', 'Getting Started')}
        onGoHome={closeAllTabs}
      />
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <Group orientation="horizontal">
          <Panel id="left-pane" defaultSize={isSplitPane ? 50 : 100} minSize={20}>
            <div 
              style={{ display: 'flex', flexDirection: 'column', height: '100%', outline: focusedGroup === 'left' ? '1px solid rgba(129, 140, 248, 0.3)' : 'none', outlineOffset: '-1px', borderRadius: '0 8px 8px 0', overflow: 'hidden' }}
              onClickCapture={() => { if (focusedGroup !== 'left') setFocusedGroup('left'); }}
            >
              <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <TabBar
                    tabs={leftTabs}
                    activeTabId={activeLeftTabId}
                    onSelectTab={setActiveLeftTabId}
                    onCloseTab={(id) => closeTab(id, 'left')}
                  />
                </div>
                {activeLeftTab && (
                  <button 
                    onClick={() => moveToOtherGroup(activeLeftTab, 'left')}
                    style={{ padding: '0 12px', color: 'var(--text-muted)', cursor: 'pointer' }}
                    title="Move to right split"
                  >
                    <Columns size={14} />
                  </button>
                )}
              </div>
              <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                {renderActiveView(activeLeftTab, 'left')}
              </div>
            </div>
          </Panel>

          {isSplitPane && (
            <>
              <Separator style={{ width: '4px', backgroundColor: 'var(--border-color)', cursor: 'col-resize' }} />
              <Panel id="right-pane" defaultSize={50} minSize={20}>
                <div 
                  style={{ display: 'flex', flexDirection: 'column', height: '100%', outline: focusedGroup === 'right' ? '1px solid rgba(129, 140, 248, 0.3)' : 'none', outlineOffset: '-1px', borderRadius: '8px 0 0 8px', overflow: 'hidden' }}
                  onClickCapture={() => { if (focusedGroup !== 'right') setFocusedGroup('right'); }}
                >
                  <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--border-color)', position: 'relative', zIndex: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <TabBar
                        tabs={rightTabs}
                        activeTabId={activeRightTabId}
                        onSelectTab={setActiveRightTabId}
                        onCloseTab={(id) => closeTab(id, 'right')}
                      />
                    </div>
                    {activeRightTab && (
                      <button 
                        onClick={() => moveToOtherGroup(activeRightTab, 'right')}
                        style={{ padding: '0 12px', color: 'var(--text-muted)', cursor: 'pointer' }}
                        title="Move to left split"
                      >
                        <Columns size={14} />
                      </button>
                    )}
                  </div>
                  <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                    {renderActiveView(activeRightTab, 'right')}
                  </div>
                </div>
              </Panel>
            </>
          )}
        </Group>
      </div>
    </div>
    </>
  );
}

export default App;
=======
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
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
