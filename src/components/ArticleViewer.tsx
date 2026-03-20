import { useState, useEffect } from 'react';
import { Pencil } from 'lucide-react';
import type { Article, Template } from '../types/electron';
import { TableOfContents } from './TableOfContents';

interface ArticleViewerProps {
  article: Article;
  onEdit: () => void;
}

export function ArticleViewer({ article, onEdit }: ArticleViewerProps) {
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getTemplates().then(setTemplates);
    }
  }, [article.id]);

  // Parse template data
  let templateData: Record<string, string> = {};
  try {
    templateData = JSON.parse(article.templateData || '{}');
  } catch {
    templateData = {};
  }

  // Parse frontmatter data
  let frontmatter: Record<string, string> = {};
  try {
    frontmatter = JSON.parse(article.frontmatter || '{}');
  } catch {
    frontmatter = {};
  }
  const frontmatterEntries = Object.entries(frontmatter);

  const template = templates.find(t => t.id === article.templateId);
  let templateFields: any[] = [];
  if (template) {
    try { templateFields = JSON.parse(template.fields); } catch { /* */ }
  }

  return (
    <div style={{
      flex: 1,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--bg-primary)',
    }}>
      <div style={{ padding: '40px 60px', flex: 1, overflowY: 'auto' }}>
        {/* Title + Edit Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            letterSpacing: '-1px',
            lineHeight: 1.2,
            flex: 1,
          }}>
            {article.title || 'Untitled'}
          </h1>
          <button
            onClick={onEdit}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              background: 'var(--accent-color)',
              color: 'white',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '14px',
              flexShrink: 0,
              marginLeft: '24px',
              transition: 'background 0.2s',
            }}
          >
            <Pencil size={16} />
            Edit
          </button>
        </div>

        {/* Template Fields (read-only) */}
        {template && templateFields.length > 0 && (
          <div style={{
            padding: '20px',
            background: 'var(--bg-tertiary)',
            borderRadius: '8px',
            marginBottom: '32px',
            border: '1px solid var(--border-color)',
          }}>
            <h3 style={{
              fontSize: '12px',
              color: 'var(--accent-color)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '16px',
              fontWeight: 600,
            }}>
              {template.name}
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px',
            }}>
              {templateFields.map((f: any, idx: number) => (
                <div key={idx}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {f.name}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                    {templateData[f.name] || '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Frontmatter Fields (read-only) */}
        {frontmatterEntries.length > 0 && (
          <div style={{
            padding: '20px',
            background: 'var(--bg-secondary)',
            borderRadius: '8px',
            marginBottom: '32px',
            border: '1px solid var(--border-color)',
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px',
            }}>
              {frontmatterEntries.map(([fName, fVal], idx: number) => (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {fName}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.5, wordBreak: 'break-word' }}>
                    {fVal || '—'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div style={{
          display: 'flex',
          gap: '24px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Created: {new Date(article.createdAt).toLocaleDateString()}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Updated: {new Date(article.updatedAt).toLocaleDateString()}
          </span>
        </div>

        {/* Content rendered as HTML */}
        <div style={{ display: 'flex', flexDirection: 'row', gap: '24px' }}>
          <div
            className="tiptap-content article-viewer"
            style={{ flex: 1, fontSize: '16px', lineHeight: 1.75, color: 'var(--text-secondary)' }}
          >
            <div
              className="tiptap"
              dangerouslySetInnerHTML={{ __html: article.content || '<p style="color: var(--text-muted); font-style: italic;">No content yet. Click Edit to start writing.</p>' }}
            />
          </div>
          <TableOfContents contentHtml={article.content} />
        </div>
      </div>
    </div>
  );
}
