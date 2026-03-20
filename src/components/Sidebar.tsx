<<<<<<< HEAD
import { FileText, Plus, Database, Network, Upload, Folder, FolderPlus, FolderOpen, ChevronRight, ChevronDown, Settings, Map, Search, X, Check, Clock, Presentation, Home, BookOpen } from 'lucide-react';
=======
import {
  FileText, Plus, Network, Upload, FolderPlus,
  FolderOpen, Folder, ChevronRight, ChevronDown,
  Settings, Map, Search, X, Check, Clock,
  Layout, Home, BookOpen, Globe, MoreHorizontal,
  Trash2, Edit3,
} from 'lucide-react';
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
import { useState, useEffect, useRef } from 'react';
import type { Category, Article } from '../types/electron';

interface SidebarProps {
  articles: Article[];
  onSelectArticle: (id: string) => void;
  onNewArticle: (categoryId?: string) => void;
  onOpenGraph: () => void;
  onImportJson: () => void;
  onOpenTemplates: () => void;
  onOpenMap: () => void;
  onOpenTimeline: () => void;
  onOpenWhiteboard: () => void;
  onOpenTutorial: () => void;
  onGoHome: () => void;
  selectedArticleId?: string;
}

<<<<<<< HEAD
export function Sidebar({ articles, onSelectArticle, onNewArticle, onOpenGraph, onImportJson, onOpenTemplates, onOpenMap, onOpenTimeline, onOpenWhiteboard, onOpenTutorial, onGoHome, selectedArticleId }: SidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState<string | null | false>(false);
  // false = not creating, null = creating at root, string = creating as child of that id
  const [newFolderName, setNewFolderName] = useState('');
  const folderInputRef = useRef<HTMLInputElement>(null);

  const generateId = () => {
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
=======
interface Universe {
  id: string;
  name: string;
  color: string;
}

const UNIVERSE_COLORS = ['#8b6fff', '#3ecf8e', '#f97316', '#38bdf8', '#e879f9', '#f43f5e', '#facc15'];

export function Sidebar({
  articles, onSelectArticle, onNewArticle, onOpenGraph,
  onImportJson, onOpenTemplates, onOpenMap, onOpenTimeline,
  onOpenWhiteboard, onOpenTutorial, onGoHome, selectedArticleId,
}: SidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  // null = creating at root, string = parent id
  const [creatingFolderUnder, setCreatingFolderUnder] = useState<string | null | false>(false);
  const [newFolderName, setNewFolderName] = useState('');
  const folderInputRef = useRef<HTMLInputElement>(null);
  const [contextMenu, setContextMenu] = useState<{
    type: 'category' | 'article'; id: string; x: number; y: number;
  } | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const renameRef = useRef<HTMLInputElement>(null);

  // Universe management (stored locally)
  const [universes, setUniverses] = useState<Universe[]>(() => {
    try {
      const s = localStorage.getItem('wb_universes');
      return s ? JSON.parse(s) : [{ id: 'default', name: 'My Universe', color: '#8b6fff' }];
    } catch { return [{ id: 'default', name: 'My Universe', color: '#8b6fff' }]; }
  });
  const [activeUniverse, setActiveUniverse] = useState(() => {
    try { return localStorage.getItem('wb_active_universe') || 'default'; } catch { return 'default'; }
  });
  const [showUniverseMenu, setShowUniverseMenu] = useState(false);
  const [creatingUniverse, setCreatingUniverse] = useState(false);
  const [newUniverseName, setNewUniverseName] = useState('');
  const universeInputRef = useRef<HTMLInputElement>(null);

  const genId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

  const saveUniverses = (u: Universe[]) => {
    setUniverses(u);
    try { localStorage.setItem('wb_universes', JSON.stringify(u)); } catch { }
  };
  const saveActiveUniverse = (id: string) => {
    setActiveUniverse(id);
    try { localStorage.setItem('wb_active_universe', id); } catch { }
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
  };

  const loadCategories = async () => {
    if (window.electronAPI) {
      const cats = await window.electronAPI.getCategories();
      setCategories(cats);
    }
  };

<<<<<<< HEAD
  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (isCreatingFolder !== false && folderInputRef.current) {
      folderInputRef.current.focus();
    }
  }, [isCreatingFolder]);

  const submitNewFolder = async () => {
    if (newFolderName.trim() && window.electronAPI) {
      const newId = generateId();
      await window.electronAPI.createCategory({
        id: newId,
        name: newFolderName.trim(),
        parentId: (isCreatingFolder === null || isCreatingFolder === 'root' || isCreatingFolder === false) ? null : (isCreatingFolder as string),
      });
      await loadCategories();
      setExpandedFolders(prev => new Set([...prev, newId]));
    }
    setIsCreatingFolder(false);
    setNewFolderName('');
  };

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  // Filter articles by search
  const filteredArticles = searchQuery.trim()
    ? articles.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : null; // null = no search active, show tree

  // Inline folder creation input
  const renderFolderInput = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', marginBottom: '4px' }}>
      <Folder size={14} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
      <input
        ref={folderInputRef}
        value={newFolderName}
        onChange={(e) => setNewFolderName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submitNewFolder();
          if (e.key === 'Escape') { setIsCreatingFolder(false); setNewFolderName(''); }
        }}
        placeholder="Folder name..."
        style={{
          flex: 1,
          padding: '4px 8px',
          background: 'var(--bg-primary)',
          border: '1px solid var(--accent-color)',
          color: 'var(--text-primary)',
          borderRadius: '4px',
          fontSize: '13px',
          outline: 'none',
        }}
      />
      <button onClick={submitNewFolder} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', padding: '2px' }} title="Confirm">
        <Check size={14} />
      </button>
      <button onClick={() => { setIsCreatingFolder(false); setNewFolderName(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }} title="Cancel">
        <X size={14} />
=======
  useEffect(() => { loadCategories(); }, []);

  // Auto-open folder input
  useEffect(() => {
    if (creatingFolderUnder !== false && folderInputRef.current)
      folderInputRef.current.focus();
  }, [creatingFolderUnder]);

  useEffect(() => {
    if (creatingUniverse && universeInputRef.current)
      universeInputRef.current.focus();
  }, [creatingUniverse]);

  useEffect(() => {
    if (renamingId && renameRef.current) renameRef.current.focus();
  }, [renamingId]);

  // Close context menu on click outside
  useEffect(() => {
    const close = () => setContextMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const submitNewFolder = async () => {
    if (newFolderName.trim() && window.electronAPI) {
      const id = genId();
      await window.electronAPI.createCategory({
        id, name: newFolderName.trim(),
        parentId: (!creatingFolderUnder || creatingFolderUnder === 'root') ? null : creatingFolderUnder as string,
      });
      await loadCategories();
      setExpandedFolders(prev => new Set([...prev, id]));
      if (creatingFolderUnder && creatingFolderUnder !== 'root')
        setExpandedFolders(prev => new Set([...prev, creatingFolderUnder as string]));
    }
    setCreatingFolderUnder(false);
    setNewFolderName('');
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.electronAPI) return;
    if (!confirm('Delete this folder and move its articles to root?')) return;
    await window.electronAPI.deleteCategory(id);
    await loadCategories();
    setContextMenu(null);
  };

  const startRenameArticle = (id: string, currentTitle: string) => {
    setRenamingId(id);
    setRenameValue(currentTitle);
    setContextMenu(null);
  };

  const submitRenameArticle = async () => {
    if (!renamingId || !renameValue.trim()) { setRenamingId(null); return; }
    const article = articles.find(a => a.id === renamingId);
    if (article && window.electronAPI) {
      await window.electronAPI.updateArticle({ ...article, title: renameValue.trim() });
    }
    setRenamingId(null);
  };

  const handleDeleteArticle = async (id: string) => {
    if (!window.electronAPI) return;
    if (!confirm('Delete this article permanently?')) return;
    await window.electronAPI.deleteArticle(id);
    setContextMenu(null);
  };

  const toggleFolder = (id: string) => {
    setExpandedFolders(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const activeUniv = universes.find(u => u.id === activeUniverse);

  // Inline folder name input
  const renderFolderInput = () => (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 8px', marginBottom: 2,
    }}>
      <Folder size={13} color="#8b6fff" />
      <input
        ref={folderInputRef}
        value={newFolderName}
        onChange={e => setNewFolderName(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') submitNewFolder();
          if (e.key === 'Escape') { setCreatingFolderUnder(false); setNewFolderName(''); }
        }}
        placeholder="Folder name…"
        style={{
          flex: 1, padding: '4px 8px',
          background: 'rgba(139,111,255,.12)',
          border: '1px solid rgba(139,111,255,.4)',
          color: '#e2deff', borderRadius: 4, fontSize: 12, outline: 'none',
        }}
      />
      <button onClick={submitNewFolder} style={{ background: 'none', border: 'none', color: '#8b6fff', cursor: 'pointer', padding: 2 }}>
        <Check size={13} />
      </button>
      <button onClick={() => { setCreatingFolderUnder(false); setNewFolderName(''); }} style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 2 }}>
        <X size={13} />
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
      </button>
    </div>
  );

<<<<<<< HEAD
  // Helper to render tree
  const renderTree = (parentId: string | null = null, depth = 0) => {
    const layerCategories = categories.filter(c => c.parentId === parentId);
    const layerArticles = articles.filter(a => a.categoryId === parentId);

    return (
      <div style={{ paddingLeft: depth === 0 ? '0' : '16px' }}>
        {layerCategories.map(cat => (
          <div key={cat.id}>
            <div 
              style={{
                padding: '4px 8px',
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                fontWeight: 500,
                fontSize: '13px',
                userSelect: 'none',
                transition: 'background-color 0.1s'
              }}
              onClick={() => toggleFolder(cat.id)}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              onContextMenu={(e) => {
                e.preventDefault();
                setIsCreatingFolder(cat.id);
                if (!expandedFolders.has(cat.id)) toggleFolder(cat.id);
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                {expandedFolders.has(cat.id) ? <ChevronDown size={14} style={{ marginRight: '6px' }} /> : <ChevronRight size={14} style={{ marginRight: '6px' }} />}
                {expandedFolders.has(cat.id) ? <FolderOpen size={14} style={{ marginRight: '8px', color: 'var(--accent-color)' }} /> : <Folder size={14} style={{ marginRight: '8px', color: 'var(--accent-color)' }} />}
                {cat.name}
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onNewArticle(cat.id); }}
                style={{ background: 'none', border: 'none', color: 'inherit', padding: '2px', cursor: 'pointer', opacity: 0.5 }}
                title="New Article here"
              >
                <Plus size={12} />
              </button>
            </div>
            {expandedFolders.has(cat.id) && (
              <>
                {isCreatingFolder === cat.id && renderFolderInput()}
=======
  const renderTree = (parentId: string | null = null, depth = 0): React.ReactNode => {
    const cats = categories.filter(c => c.parentId === parentId);
    const arts = articles.filter(a => a.categoryId === parentId);

    return (
      <div style={{ paddingLeft: depth === 0 ? 0 : 14 }}>
        {cats.map(cat => (
          <div key={cat.id}>
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '5px 8px', borderRadius: 5, cursor: 'pointer',
                color: '#9d96c8', fontSize: 12, fontWeight: 500,
                transition: 'background .12s',
                userSelect: 'none',
              }}
              onClick={() => toggleFolder(cat.id)}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,.04)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              onContextMenu={e => {
                e.preventDefault();
                setContextMenu({ type: 'category', id: cat.id, x: e.clientX, y: e.clientY });
              }}
            >
              {expandedFolders.has(cat.id)
                ? <ChevronDown size={11} style={{ flexShrink: 0, opacity: .5 }} />
                : <ChevronRight size={11} style={{ flexShrink: 0, opacity: .5 }} />}
              {expandedFolders.has(cat.id)
                ? <FolderOpen size={13} color="#8b6fff" style={{ flexShrink: 0 }} />
                : <Folder size={13} color="#8b6fff" style={{ flexShrink: 0 }} />}
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {cat.name}
              </span>
              <button
                onClick={e => { e.stopPropagation(); onNewArticle(cat.id); }}
                style={{
                  background: 'none', border: 'none', color: '#504d6e',
                  cursor: 'pointer', padding: 2, opacity: 0, transition: 'opacity .15s',
                }}
                className="cat-action"
                title="New article here"
              >
                <Plus size={11} />
              </button>
              <button
                onClick={e => { e.stopPropagation(); setCreatingFolderUnder(cat.id); toggleFolder(cat.id); }}
                style={{
                  background: 'none', border: 'none', color: '#504d6e',
                  cursor: 'pointer', padding: 2, opacity: 0, transition: 'opacity .15s',
                }}
                className="cat-action"
                title="New subfolder"
              >
                <FolderPlus size={11} />
              </button>
            </div>

            {expandedFolders.has(cat.id) && (
              <>
                {creatingFolderUnder === cat.id && renderFolderInput()}
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
                {renderTree(cat.id, depth + 1)}
              </>
            )}
          </div>
        ))}
<<<<<<< HEAD
        {layerArticles.map(article => (
          <div 
            key={article.id}
            onClick={() => onSelectArticle(article.id)}
            style={{
              padding: '4px 12px 4px 24px',
              cursor: 'pointer',
              backgroundColor: article.id === selectedArticleId ? 'var(--bg-tertiary)' : 'transparent',
              color: article.id === selectedArticleId ? 'var(--text-primary)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              fontSize: '13px',
              transition: 'all 0.1s',
              borderLeft: article.id === selectedArticleId ? '2px solid var(--accent-color)' : '2px solid transparent',
              marginBottom: '1px'
            }}
          >
            <FileText size={13} style={{ marginRight: '6px', opacity: 0.7 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {article.title || 'Untitled'}
            </span>
=======

        {arts.map(article => (
          <div key={article.id}
            onClick={() => onSelectArticle(article.id)}
            onContextMenu={e => {
              e.preventDefault();
              setContextMenu({ type: 'article', id: article.id, x: e.clientX, y: e.clientY });
            }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 8px 5px 22px',
              borderRadius: 5, cursor: 'pointer',
              background: article.id === selectedArticleId ? 'rgba(139,111,255,.12)' : 'transparent',
              color: article.id === selectedArticleId ? '#c4b5fd' : '#6b6890',
              fontSize: 12, transition: 'all .12s',
              borderLeft: article.id === selectedArticleId ? '2px solid #8b6fff' : '2px solid transparent',
              marginBottom: 1,
            }}
            onMouseEnter={e => { if (article.id !== selectedArticleId) e.currentTarget.style.background = 'rgba(255,255,255,.03)'; }}
            onMouseLeave={e => { if (article.id !== selectedArticleId) e.currentTarget.style.background = 'transparent'; }}
          >
            <FileText size={11} style={{ flexShrink: 0, opacity: .6 }} />
            {renamingId === article.id ? (
              <input
                ref={renameRef}
                value={renameValue}
                onChange={e => setRenameValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') submitRenameArticle(); if (e.key === 'Escape') setRenamingId(null); }}
                onBlur={submitRenameArticle}
                onClick={e => e.stopPropagation()}
                style={{
                  flex: 1, background: 'rgba(139,111,255,.15)',
                  border: '1px solid rgba(139,111,255,.4)',
                  color: '#e2deff', borderRadius: 3, fontSize: 12,
                  padding: '2px 6px', outline: 'none',
                }}
              />
            ) : (
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {article.title || 'Untitled'}
              </span>
            )}
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
          </div>
        ))}
      </div>
    );
  };

<<<<<<< HEAD
  return (
    <div className="glass-panel" style={{
      width: '280px',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      color: 'var(--text-primary)',
      zIndex: 10
    }}>
      <div style={{ padding: '12px 16px 8px', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', margin: 0 }}>Explorer</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => onNewArticle()} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="New Article">
              <Plus size={14} />
            </button>
            <button onClick={() => { setIsCreatingFolder('root'); setNewFolderName(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="New Folder">
              <FolderPlus size={14} />
            </button>
            <button onClick={onGoHome} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }} title="Go to Dashboard">
              <Home size={14} />
            </button>
          </div>
        </div>
        
        {/* Search Bar */}
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            style={{
              width: '100%',
              padding: '8px 32px 8px 30px',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-primary)',
              borderRadius: '6px',
              fontSize: '13px',
              outline: 'none',
            }}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {[
            { icon: <Network size={14} />, label: 'Graph', onClick: onOpenGraph },
            { icon: <Presentation size={14} />, label: 'Board', onClick: onOpenWhiteboard },
            { icon: <Map size={14} />, label: 'Map', onClick: onOpenMap },
            { icon: <Clock size={14} />, label: 'Timeline', onClick: onOpenTimeline },
            { icon: <Upload size={14} />, label: 'Import', onClick: onImportJson },
            { icon: <Settings size={14} />, label: 'Templates', onClick: onOpenTemplates },
          ].map((btn, i) => (
            <button
              key={i}
              onClick={btn.onClick}
              style={{
                flex: '1 1 auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                backgroundColor: 'transparent',
                color: 'var(--text-secondary)',
                padding: '4px 6px',
                borderRadius: '4px',
                border: '1px solid transparent',
                fontSize: '11px',
                cursor: 'pointer',
                transition: 'all 0.1s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
              title={btn.label}
            >
              {btn.icon}
              <span>{btn.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        <div style={{ padding: '8px', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          <Database size={11} /> {searchQuery ? 'Search Results' : 'Entities'}
        </div>

        {/* Inline folder creation at root */}
        {isCreatingFolder === 'root' && renderFolderInput()}

        {filteredArticles ? (
          // Search results (flat list)
          filteredArticles.length > 0 ? (
            filteredArticles.map(article => (
              <div 
                key={article.id}
                onClick={() => { onSelectArticle(article.id); setSearchQuery(''); }}
                style={{
                  padding: '7px 12px',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  backgroundColor: article.id === selectedArticleId ? 'var(--bg-tertiary)' : 'transparent',
                  color: article.id === selectedArticleId ? 'var(--text-primary)' : 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '13px',
                  marginBottom: '1px',
                }}
              >
                <FileText size={13} style={{ marginRight: '10px', opacity: 0.7 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {article.title || 'Untitled'}
                </span>
              </div>
            ))
          ) : (
            <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No results found.
            </div>
          )
        ) : (
          // Normal tree view
          renderTree(null, 0)
        )}
      </div>

      <div style={{ padding: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '8px' }}>
        <button 
          onClick={onOpenTutorial}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', transition: 'all 0.2s' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-color)'; }}
        >
          <BookOpen size={14} /> Help / Tutorial
        </button>
      </div>
    </div>
  );
}
=======
  // Filtered search results
  const filteredArticles = searchQuery.trim()
    ? articles.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : null;

  const toolButtons = [
    { icon: Network, label: 'Graph', onClick: onOpenGraph },
    { icon: Layout, label: 'Board', onClick: onOpenWhiteboard },
    { icon: Map, label: 'Map', onClick: onOpenMap },
    { icon: Clock, label: 'Timeline', onClick: onOpenTimeline },
    { icon: Upload, label: 'Import', onClick: onImportJson },
    { icon: Settings, label: 'Templates', onClick: onOpenTemplates },
  ];

  return (
    <>
      <style>{`
        .cat-action { display:none !important; }
        div:hover > .cat-action, div:hover .cat-action { display:flex !important; opacity:1 !important; }
        /* Make folder row show actions on hover */
        [data-folder-row]:hover .cat-action { opacity:1 !important; }
      `}</style>

      <aside style={{
        width: 252, flexShrink: 0,
        borderRight: '1px solid rgba(255,255,255,.055)',
        display: 'flex', flexDirection: 'column',
        height: '100%',
        background: '#0d0d16',
        color: '#9d96c8',
        fontSize: 12,
        zIndex: 10,
      }}>

        {/* ── Universe Switcher */}
        <div style={{
          padding: '12px 12px 0',
          borderBottom: '1px solid rgba(255,255,255,.05)',
          paddingBottom: 10,
        }}>
          <button
            onClick={() => setShowUniverseMenu(v => !v)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 10px', borderRadius: 7,
              background: 'rgba(139,111,255,.08)',
              border: '1px solid rgba(139,111,255,.18)',
              color: '#e2deff', cursor: 'pointer',
              transition: 'all .15s', textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,111,255,.13)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,111,255,.08)'}
          >
            <Globe size={13} color={activeUniv?.color || '#8b6fff'} />
            <span style={{ flex: 1, fontWeight: 500, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeUniv?.name || 'My Universe'}
            </span>
            <ChevronDown size={12} style={{ opacity: .5, transform: showUniverseMenu ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
          </button>

          {showUniverseMenu && (
            <div style={{
              marginTop: 4, padding: '4px 0',
              background: '#131320',
              border: '1px solid rgba(255,255,255,.07)',
              borderRadius: 8, overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(0,0,0,.5)',
            }}>
              {universes.map(u => (
                <div key={u.id} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '7px 12px', cursor: 'pointer',
                  background: u.id === activeUniverse ? 'rgba(255,255,255,.05)' : 'transparent',
                  transition: 'background .12s',
                }}
                  onClick={() => { saveActiveUniverse(u.id); setShowUniverseMenu(false); }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = u.id === activeUniverse ? 'rgba(255,255,255,.05)' : 'transparent'}
                >
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: u.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 12, color: '#c4b5fd' }}>{u.name}</span>
                  {u.id === activeUniverse && <Check size={11} color="#8b6fff" />}
                </div>
              ))}

              <div style={{ borderTop: '1px solid rgba(255,255,255,.05)', margin: '4px 0' }} />

              {creatingUniverse ? (
                <div style={{ display: 'flex', gap: 5, padding: '6px 10px', alignItems: 'center' }}>
                  <input
                    ref={universeInputRef}
                    value={newUniverseName}
                    onChange={e => setNewUniverseName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && newUniverseName.trim()) {
                        const id = genId();
                        const color = UNIVERSE_COLORS[universes.length % UNIVERSE_COLORS.length];
                        const newU = { id, name: newUniverseName.trim(), color };
                        saveUniverses([...universes, newU]);
                        saveActiveUniverse(id);
                        setCreatingUniverse(false);
                        setNewUniverseName('');
                        setShowUniverseMenu(false);
                      }
                      if (e.key === 'Escape') { setCreatingUniverse(false); setNewUniverseName(''); }
                    }}
                    placeholder="Universe name…"
                    style={{
                      flex: 1, padding: '4px 8px',
                      background: 'rgba(255,255,255,.05)',
                      border: '1px solid rgba(139,111,255,.35)',
                      color: '#e2deff', borderRadius: 4, fontSize: 12, outline: 'none',
                    }}
                  />
                  <button onClick={() => setCreatingUniverse(false)} style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer' }}>
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => setCreatingUniverse(true)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '7px 12px', cursor: 'pointer', color: '#504d6e',
                    transition: 'color .12s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#8b6fff'}
                  onMouseLeave={e => e.currentTarget.style.color = '#504d6e'}
                >
                  <Plus size={12} />
                  <span style={{ fontSize: 12 }}>New Universe</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Search */}
        <div style={{ padding: '10px 10px 6px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={12} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: '#504d6e' }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search articles…"
              style={{
                width: '100%', padding: '7px 28px 7px 28px',
                background: 'rgba(255,255,255,.04)',
                border: '1px solid rgba(255,255,255,.06)',
                color: '#c4b5fd', borderRadius: 6, fontSize: 12, outline: 'none',
                transition: 'border-color .15s',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(139,111,255,.35)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.06)'}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{
                position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 2,
              }}>
                <X size={11} />
              </button>
            )}
          </div>
        </div>

        {/* ── Quick-access tools */}
        <div style={{
          padding: '4px 10px 8px',
          display: 'flex', flexWrap: 'wrap', gap: 4,
          borderBottom: '1px solid rgba(255,255,255,.05)',
        }}>
          {toolButtons.map((btn, i) => {
            const Icon = btn.icon;
            return (
              <button key={i} onClick={btn.onClick} style={{
                flex: '1 1 auto', minWidth: 60,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                padding: '5px 6px',
                background: 'transparent',
                border: '1px solid rgba(255,255,255,.055)',
                color: '#504d6e', borderRadius: 5, fontSize: 11,
                cursor: 'pointer', transition: 'all .12s',
              }}
                onMouseEnter={e => { e.currentTarget.style.color = '#c4b5fd'; e.currentTarget.style.background = 'rgba(255,255,255,.04)'; e.currentTarget.style.borderColor = 'rgba(139,111,255,.25)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#504d6e'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.055)'; }}
                title={btn.label}
              >
                <Icon size={12} strokeWidth={1.5} />
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Explorer header */}
        <div style={{
          padding: '10px 12px 4px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: '#504d6e', fontWeight: 500 }}>
            Explorer
          </span>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              onClick={() => onNewArticle()}
              title="New Article"
              style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 3, borderRadius: 4, transition: 'color .12s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#8b6fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#504d6e'}
            ><Plus size={13} /></button>
            <button
              onClick={() => { setCreatingFolderUnder('root'); setNewFolderName(''); }}
              title="New Folder"
              style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 3, borderRadius: 4, transition: 'color .12s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#8b6fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#504d6e'}
            ><FolderPlus size={13} /></button>
            <button
              onClick={onGoHome}
              title="Home"
              style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 3, borderRadius: 4, transition: 'color .12s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#8b6fff'}
              onMouseLeave={e => e.currentTarget.style.color = '#504d6e'}
            ><Home size={13} /></button>
          </div>
        </div>

        {/* ── Tree / Search results */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '4px 8px 8px' }}>
          {creatingFolderUnder === 'root' && renderFolderInput()}

          {filteredArticles ? (
            filteredArticles.length > 0 ? filteredArticles.map(article => (
              <div
                key={article.id}
                onClick={() => { onSelectArticle(article.id); setSearchQuery(''); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 10px', borderRadius: 5, cursor: 'pointer',
                  background: article.id === selectedArticleId ? 'rgba(139,111,255,.12)' : 'transparent',
                  color: article.id === selectedArticleId ? '#c4b5fd' : '#6b6890',
                  fontSize: 12, marginBottom: 2,
                  transition: 'all .12s',
                }}
                onMouseEnter={e => { if (article.id !== selectedArticleId) e.currentTarget.style.background = 'rgba(255,255,255,.03)'; }}
                onMouseLeave={e => { if (article.id !== selectedArticleId) e.currentTarget.style.background = 'transparent'; }}
              >
                <FileText size={11} style={{ flexShrink: 0, opacity: .6 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {article.title || 'Untitled'}
                </span>
              </div>
            )) : (
              <div style={{ padding: 16, textAlign: 'center', color: '#504d6e', fontSize: 12 }}>
                No results for "{searchQuery}"
              </div>
            )
          ) : renderTree(null, 0)}
        </div>

        {/* ── Help */}
        <div style={{ padding: '8px 10px', borderTop: '1px solid rgba(255,255,255,.05)' }}>
          <button
            onClick={onOpenTutorial}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              padding: '7px 10px',
              background: 'transparent', border: '1px solid rgba(255,255,255,.06)',
              color: '#504d6e', borderRadius: 6, fontSize: 11, cursor: 'pointer', transition: 'all .15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.borderColor = 'rgba(139,111,255,.28)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = '#504d6e'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.06)'; }}
          >
            <BookOpen size={12} strokeWidth={1.5} />
            Getting Started
          </button>
        </div>
      </aside>

      {/* Context Menu */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed', left: contextMenu.x, top: contextMenu.y,
            background: '#131320', border: '1px solid rgba(255,255,255,.09)',
            borderRadius: 8, padding: '4px 0', zIndex: 9999, minWidth: 160,
            boxShadow: '0 12px 32px rgba(0,0,0,.6)',
          }}
          onClick={e => e.stopPropagation()}
        >
          {contextMenu.type === 'category' ? <>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', cursor: 'pointer', color: '#9d96c8', fontSize: 12, transition: 'background .1s' }}
              onClick={() => { setCreatingFolderUnder(contextMenu.id); setExpandedFolders(p => new Set([...p, contextMenu.id])); setContextMenu(null); }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <FolderPlus size={12} /> New Subfolder
            </div>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', cursor: 'pointer', color: '#9d96c8', fontSize: 12, transition: 'background .1s' }}
              onClick={() => { onNewArticle(contextMenu.id); setContextMenu(null); }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Plus size={12} /> New Article Here
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,.06)', margin: '3px 0' }} />
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', cursor: 'pointer', color: '#ef4444', fontSize: 12, transition: 'background .1s' }}
              onClick={() => handleDeleteCategory(contextMenu.id)}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Trash2 size={12} /> Delete Folder
            </div>
          </> : <>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', cursor: 'pointer', color: '#9d96c8', fontSize: 12, transition: 'background .1s' }}
              onClick={() => {
                const a = articles.find(a => a.id === contextMenu.id);
                if (a) startRenameArticle(a.id, a.title);
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.05)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Edit3 size={12} /> Rename
            </div>
            <div
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 14px', cursor: 'pointer', color: '#ef4444', fontSize: 12, transition: 'background .1s' }}
              onClick={() => handleDeleteArticle(contextMenu.id)}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Trash2 size={12} /> Delete Article
            </div>
          </>}
        </div>
      )}
    </>
  );
}
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
