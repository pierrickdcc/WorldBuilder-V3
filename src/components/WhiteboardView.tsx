import { useState, useRef, useEffect } from 'react';
import { Maximize, Search, Plus } from 'lucide-react';
import type { Article } from '../types/electron';

interface WhiteboardViewProps {
  articles: Article[];
  onSelectArticle: (id: string) => void;
  onNewArticle: () => void;
}

export function WhiteboardView({ articles, onSelectArticle, onNewArticle }: WhiteboardViewProps) {
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [positions, setPositions] = useState<Record<string, { x: number, y: number }>>({});
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const startPanRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const startDragRef = useRef({ x: 0, y: 0, nx: 0, ny: 0 });

  // Load positions from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('worldbuilder_whiteboard');
      if (saved) {
        setPositions(JSON.parse(saved));
      } else {
        // Init a rough scatter
        const initial: Record<string, { x: number, y: number }> = {};
        articles.forEach((a, i) => {
          initial[a.id] = {
            x: (i % 10) * 250 - 1000,
            y: Math.floor(i / 10) * 150 - 500
          };
        });
        setPositions(initial);
      }
    } catch {
      // ignore
    }
  }, [articles]);

  // Save on change
  useEffect(() => {
    if (Object.keys(positions).length > 0) {
      localStorage.setItem('worldbuilder_whiteboard', JSON.stringify(positions));
    }
  }, [positions]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      const newScale = Math.min(Math.max(0.1, transform.scale * (1 + delta)), 5);
      // Try to zoom to mouse center if possible (simplified here)
      setTransform(t => ({ ...t, scale: newScale }));
    } else {
      // Pan
      setTransform(t => ({
        ...t,
        x: t.x - e.deltaX,
        y: t.y - e.deltaY,
      }));
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.wb-node')) return; // handled by node
    setIsPanning(true);
    startPanRef.current = { x: e.clientX, y: e.clientY, tx: transform.x, ty: transform.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      const dx = e.clientX - startPanRef.current.x;
      const dy = e.clientY - startPanRef.current.y;
      setTransform({ ...transform, x: startPanRef.current.tx + dx, y: startPanRef.current.ty + dy });
    } else if (draggingNode) {
      const dx = (e.clientX - startDragRef.current.x) / transform.scale;
      const dy = (e.clientY - startDragRef.current.y) / transform.scale;
      setPositions(prev => ({
        ...prev,
        [draggingNode]: {
          x: startDragRef.current.nx + dx,
          y: startDragRef.current.ny + dy
        }
      }));
    }
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    setDraggingNode(null);
  };

  const centerBoard = () => setTransform({ x: 0, y: 0, scale: 1 });

  const filteredArticles = articles.filter(a => 
    !searchQuery || a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: 'var(--bg-base)' }}>
      {/* Background Dots */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(var(--border-color) 1px, transparent 1px)',
        backgroundSize: `${40 * transform.scale}px ${40 * transform.scale}px`,
        backgroundPosition: `${transform.x}px ${transform.y}px`,
        opacity: 0.5,
        pointerEvents: 'none'
      }} />

      {/* Infinite Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: isPanning ? 'grabbing' : 'grab',
          touchAction: 'none'
        }}
      >
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0'
        }}>
          {filteredArticles.map(article => {
            const pos = positions[article.id] || { x: 0, y: 0 };
            return (
              <div
                key={article.id}
                className="wb-node glass-card"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingNode(article.id);
                  startDragRef.current = { x: e.clientX, y: e.clientY, nx: pos.x, ny: pos.y };
                  (e.target as HTMLElement).setPointerCapture(e.pointerId);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  onSelectArticle(article.id);
                }}
                style={{
                  position: 'absolute',
                  left: pos.x,
                  top: pos.y,
                  width: '200px',
                  padding: '16px',
                  cursor: draggingNode === article.id ? 'grabbing' : 'grab',
                  zIndex: draggingNode === article.id ? 100 : 1,
                  boxShadow: draggingNode === article.id ? '0 0 20px var(--accent-glow)' : undefined,
                  border: '1px solid var(--border-color)',
                  userSelect: 'none'
                }}
              >
                <div style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '8px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {article.title || 'Untitled'}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {article.content.replace(/<[^>]+>/g, '') || 'No content...'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating HUD */}
      <div className="glass-panel" style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '12px 24px',
        borderRadius: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        zIndex: 10,
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
      }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-color)' }} />
          <input 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter ideas..."
            style={{
              padding: '6px 12px 6px 30px',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-tertiary)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              width: '150px',
              outline: 'none'
            }}
          />
        </div>
        <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} />
        <button onClick={centerBoard} style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
          <Maximize size={16} style={{ color: 'var(--accent-secondary)' }} />
          Center
        </button>
        <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} />
        <button onClick={onNewArticle} style={{ color: 'var(--accent-color)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
          <Plus size={16} />
          New Idea
        </button>
      </div>
    </div>
  );
}
