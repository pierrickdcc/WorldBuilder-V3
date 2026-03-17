import { FileText, Plus, Database, Network, Upload, Folder, FolderPlus, FolderOpen, ChevronRight, ChevronDown, Settings, Map, Search, X, Check } from 'lucide-react';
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
  selectedArticleId?: string;
}

export function Sidebar({ articles, onSelectArticle, onNewArticle, onOpenGraph, onImportJson, onOpenTemplates, onOpenMap, selectedArticleId }: SidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreatingFolder, setIsCreatingFolder] = useState<string | null | false>(false);
  // false = not creating, null = creating at root, string = creating as child of that id
  const [newFolderName, setNewFolderName] = useState('');
  const folderInputRef = useRef<HTMLInputElement>(null);

  const loadCategories = async () => {
    if (window.electronAPI) {
      const cats = await window.electronAPI.getCategories();
      setCategories(cats);
    }
  };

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
      await window.electronAPI.createCategory({
        id: crypto.randomUUID(),
        name: newFolderName.trim(),
        parentId: isCreatingFolder === null ? null : (isCreatingFolder as string),
      });
      await loadCategories();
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
      </button>
    </div>
  );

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
                padding: '6px 8px',
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                borderRadius: '6px',
                color: 'var(--text-secondary)',
                fontWeight: 500,
                fontSize: '13px',
                userSelect: 'none',
              }}
              onClick={() => toggleFolder(cat.id)}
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
                {renderTree(cat.id, depth + 1)}
              </>
            )}
          </div>
        ))}
        {layerArticles.map(article => (
          <div 
            key={article.id}
            onClick={() => onSelectArticle(article.id)}
            style={{
              padding: '7px 12px 7px 24px',
              cursor: 'pointer',
              borderRadius: '6px',
              backgroundColor: article.id === selectedArticleId ? 'var(--bg-tertiary)' : 'transparent',
              color: article.id === selectedArticleId ? 'var(--text-primary)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              fontSize: '13px',
              transition: 'all 0.15s',
              borderLeft: article.id === selectedArticleId ? '3px solid var(--accent-color)' : '3px solid transparent',
              marginBottom: '1px'
            }}
          >
            <FileText size={13} style={{ marginRight: '10px', opacity: 0.7 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {article.title || 'Untitled'}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{
      width: '280px',
      backgroundColor: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      color: 'var(--text-primary)'
    }}>
      <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid var(--border-color)' }}>
        <h2 style={{ fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '12px' }}>WorldBuilder</h2>
        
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

      <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <button 
          onClick={() => onNewArticle()}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            backgroundColor: 'var(--accent-color)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 500,
            fontSize: '13px',
            transition: 'background-color 0.2s',
          }}
        >
          <Plus size={15} /> New Article
        </button>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {[
            { icon: <FolderPlus size={14} />, label: 'Folder', onClick: () => { setIsCreatingFolder(null); setNewFolderName(''); } },
            { icon: <Network size={14} />, label: 'Graph', onClick: onOpenGraph },
            { icon: <Upload size={14} />, label: 'Import', onClick: onImportJson },
            { icon: <Settings size={14} />, label: 'Templates', onClick: onOpenTemplates },
            { icon: <Map size={14} />, label: 'Map', onClick: onOpenMap },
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
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                padding: '6px 8px',
                borderRadius: '5px',
                border: '1px solid var(--border-color)',
                fontSize: '11px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.15s',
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
        {isCreatingFolder === null && renderFolderInput()}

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
    </div>
  );
}
