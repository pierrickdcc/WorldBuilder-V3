import React, { useState, useEffect, useRef } from 'react';
import { Search, FileText, Command } from 'lucide-react';
import type { Article } from '../types/electron';

interface CommandPaletteProps {
  articles: Article[];
  onSelectArticle: (id: string) => void;
}

export function CommandPalette({ articles, onSelectArticle }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter articles
  const filteredArticles = searchQuery.trim()
    ? articles.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : articles.slice(0, 5); // Show top 5 by default or recent

  // Handle global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Handle navigation inside the palette
  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filteredArticles.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredArticles.length > 0) {
        selectArticle(filteredArticles[selectedIndex].id);
      }
    }
  };

  const selectArticle = (id: string) => {
    onSelectArticle(id);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingTop: '15vh',
      zIndex: 9999,
    }} onClick={() => setIsOpen(false)}>
      <div 
        style={{
          width: '600px',
          maxWidth: '90vw',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: '12px',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)',
          border: '1px solid var(--border-color)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '16px',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <Search size={20} style={{ color: 'var(--text-muted)', marginRight: '12px' }} />
          <input
            ref={inputRef}
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search for articles... (Cmd+K to open)"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '16px',
            }}
          />
          <div style={{
            display: 'flex',
            gap: '4px',
            color: 'var(--text-muted)',
            fontSize: '12px',
            opacity: 0.7,
            backgroundColor: 'var(--bg-tertiary)',
            padding: '4px 8px',
            borderRadius: '4px'
          }}>
            <Command size={14} /> K
          </div>
        </div>

        <div style={{
          maxHeight: '400px',
          overflowY: 'auto',
          padding: '8px',
        }}>
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article, index) => (
              <div
                key={article.id}
                onClick={() => selectArticle(article.id)}
                onMouseEnter={() => setSelectedIndex(index)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  backgroundColor: index === selectedIndex ? 'var(--accent-color)' : 'transparent',
                  color: index === selectedIndex ? '#fff' : 'var(--text-primary)',
                  transition: 'background-color 0.1s',
                }}
              >
                <FileText size={16} style={{ 
                  marginRight: '12px', 
                  opacity: 0.8,
                  color: index === selectedIndex ? '#fff' : 'var(--text-muted)'
                }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>
                    {article.title || 'Untitled'}
                  </div>
                  {/* Could add breadcrumbs or category here later */}
                </div>
              </div>
            ))
          ) : (
            <div style={{
              padding: '32px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '14px',
            }}>
              No articles found matching "{searchQuery}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
