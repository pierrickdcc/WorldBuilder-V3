import { X } from 'lucide-react';

export type TabType = 'article' | 'graph' | 'map' | 'templates' | 'timeline' | 'whiteboard' | 'tutorial';

export interface Tab {
  id: string; // Unique ID for the tab, usually the article ID or view type
  type: TabType;
  title: string;
}

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
}

export function TabBar({ tabs, activeTabId, onSelectTab, onCloseTab }: TabBarProps) {
  if (tabs.length === 0) return null;

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      alignItems: 'flex-end',
      backgroundColor: 'var(--bg-tertiary)',
      height: '35px',
      overflowX: 'auto',
      flexShrink: 0,
      scrollbarWidth: 'none', // Firefox
      zIndex: 5
    }}>
      {tabs.map(tab => {
        const isActive = tab.id === activeTabId;
        return (
          <div
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '0 10px',
              backgroundColor: isActive ? 'var(--bg-primary)' : 'transparent',
              borderRight: '1px solid var(--border-color)',
              borderTop: isActive ? '1px solid var(--accent-color)' : '1px solid transparent',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '13px',
              height: '100%',
              minWidth: '120px',
              maxWidth: '200px',
              transition: 'background-color 0.1s ease',
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <span style={{ 
              whiteSpace: 'nowrap', 
              overflow: 'hidden', 
              textOverflow: 'ellipsis',
              flex: 1
            }}>
              {tab.title}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseTab(tab.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                borderRadius: '4px',
                color: isActive ? 'var(--text-secondary)' : 'var(--text-muted)',
                opacity: 0.8,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = isActive ? 'var(--text-secondary)' : 'var(--text-muted)';
              }}
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
