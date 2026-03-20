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
      alignItems: 'center',
      borderBottom: '1px solid var(--border-color)',
      padding: '6px 8px',
      gap: '8px',
      height: '44px',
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
              padding: '6px 12px',
              backgroundColor: isActive ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
              borderRadius: '6px',
              color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: isActive ? 500 : 400,
              height: '32px',
              minWidth: '120px',
              maxWidth: '200px',
              transition: 'all 0.15s ease',
              boxShadow: isActive ? '0 0 12px var(--accent-glow), inset 0 1px 0 rgba(255,255,255,0.05)' : 'none',
              borderBottom: isActive ? '2px solid var(--accent-color)' : '2px solid transparent',
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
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
