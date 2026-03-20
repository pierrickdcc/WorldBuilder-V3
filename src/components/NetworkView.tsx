import { useRef, useMemo, useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { Article } from '../types/electron';

interface NetworkViewProps {
  articles: Article[];
  onNodeClick: (nodeId: string) => void;
}

export function NetworkView({ articles, onNodeClick }: NetworkViewProps) {
  const fgRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    window.addEventListener('resize', updateDimensions);
    updateDimensions();
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  const graphData = useMemo(() => {
    const nodes = articles.map(art => ({
      id: art.id,
      name: art.title || 'Untitled',
      val: 1
    }));

    const links: Array<{source: string, target: string}> = [];
    
    // Simplistic link extraction: find [[Article Name]]
    articles.forEach(art => {
      const regex = /\[\[(.*?)\]\]/g;
      let match;
      while ((match = regex.exec(art.content)) !== null) {
        const targetTitle = match[1].trim();
        const targetNode = nodes.find(n => n.name === targetTitle);
        if (targetNode && targetNode.id !== art.id) {
          links.push({
            source: art.id,
            target: targetNode.id
          });
        }
      }
    });

    return { nodes, links };
  }, [articles]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', backgroundColor: 'var(--bg-primary)', overflow: 'hidden' }}>
      {dimensions.width > 0 && (
        <ForceGraph2D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeLabel="name"
          nodeColor={() => 'var(--accent-color)'}
          linkColor={() => 'var(--border-color)'}
          backgroundColor="var(--bg-primary)"
          onNodeClick={(node) => onNodeClick(node.id as string)}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const label = node.name as string;
            const fontSize = 12/globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;
            const textWidth = ctx.measureText(label).width;
            const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); 

            ctx.fillStyle = 'rgba(15, 17, 21, 0.8)';
            ctx.fillRect((node.x || 0) - bckgDimensions[0] / 2, (node.y || 0) - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'var(--text-primary)';
            ctx.fillText(label, node.x || 0, node.y || 0);

            node.__bckgDimensions = bckgDimensions; 
          }}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.fillStyle = color;
            const bckgDimensions = (node as any).__bckgDimensions;
            bckgDimensions && ctx.fillRect((node.x || 0) - bckgDimensions[0] / 2, (node.y || 0) - bckgDimensions[1] / 2, bckgDimensions[0], bckgDimensions[1]);
          }}
        />
      )}
    </div>
  );
}
