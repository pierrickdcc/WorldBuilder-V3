import { useMemo } from 'react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  contentHtml: string;
  onNavigate?: (id: string) => void;
}

export function TableOfContents({ contentHtml, onNavigate }: TableOfContentsProps) {
  const toc = useMemo<TocItem[]>(() => {
    if (!contentHtml) return [];
    
    // Create a temporary DOM element to parse HTML safely
    const parser = new DOMParser();
    const doc = parser.parseFromString(contentHtml, 'text/html');
    
    const headings = doc.querySelectorAll('h1, h2, h3');
    const items: TocItem[] = [];
    
    headings.forEach((h, index) => {
      const text = h.textContent?.trim() || 'Untitled section';
      const level = parseInt(h.tagName[1], 10);
      
      items.push({
        id: `heading-${index}`,
        text,
        level,
      });
    });
    
    return items;
  }, [contentHtml]);

  const handleNavigate = (index: number) => {
    // Find headings inside the editor/viewer container and scroll to the matching index
    const editorContainer = document.querySelector('.tiptap-content, .tiptap');
    if (editorContainer) {
      const headings = editorContainer.querySelectorAll('h1, h2, h3');
      const target = headings[index];
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if (onNavigate) onNavigate(`heading-${index}`);
  };

  if (toc.length === 0) return null;

  return (
    <div style={{
      width: '200px',
      padding: '16px',
      borderLeft: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-secondary)',
      height: '100%',
      overflowY: 'auto'
    }}>
      <h3 style={{
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        color: 'var(--text-muted)',
        fontWeight: 600,
        marginBottom: '16px'
      }}>
        Table of Contents
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {toc.map((item, i) => (
          <div
            key={i}
            onClick={() => handleNavigate(i)}
            style={{
              paddingLeft: `${(item.level - 1) * 12}px`,
              fontSize: '12px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              lineHeight: 1.4,
              opacity: 0.8,
              transition: 'opacity 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-primary)';
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.opacity = '0.8';
            }}
          >
            {item.text}
          </div>
        ))}
      </div>
    </div>
  );
}
