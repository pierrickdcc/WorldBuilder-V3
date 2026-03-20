import { useState, useEffect } from 'react';
import { Pencil, Calendar, RefreshCw, Tag } from 'lucide-react';
import type { Article, Template } from '../types/electron';

interface ArticleViewerProps {
  article: Article;
  onEdit: () => void;
}

export function ArticleViewer({ article, onEdit }: ArticleViewerProps) {
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    if (window.electronAPI) window.electronAPI.getTemplates().then(setTemplates);
  }, [article.id]);

  let templateData: Record<string, string> = {};
  try { templateData = JSON.parse(article.templateData || '{}'); } catch { /* */ }

  let frontmatter: Record<string, string> = {};
  try { frontmatter = JSON.parse(article.frontmatter || '{}'); } catch { /* */ }
  const fmEntries = Object.entries(frontmatter);

  const template = templates.find(t => t.id === article.templateId);
  let templateFields: any[] = [];
  if (template) { try { templateFields = JSON.parse(template.fields); } catch { /* */ } }

  return (
    <div className="article-viewer" style={{
      flex: 1, height: '100%', overflowY: 'auto',
      background: 'var(--bg-1)',
    }}>
      <div style={{ maxWidth: 840, margin: '0 auto', padding: '48px 48px 80px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, gap: 24 }}>
          <h1 style={{
            fontSize: 38, fontWeight: 800, fontFamily: 'var(--font-display)',
            color: 'var(--text-1)', letterSpacing: '-.03em', lineHeight: 1.15, flex: 1,
          }}>
            {article.title || 'Untitled'}
          </h1>
          <button
            onClick={onEdit}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px',
              background: 'var(--accent)', color: '#fff', borderRadius: 8,
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13,
              flexShrink: 0, transition: 'all .2s',
              boxShadow: '0 4px 16px rgba(var(--accent-rgb), .35)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            <Pencil size={14} /> Edit
          </button>
        </div>

        {/* Metadata bar */}
        <div style={{
          display: 'flex', gap: 20, marginBottom: 28, paddingBottom: 20,
          borderBottom: '1px solid var(--border-0)',
          color: 'var(--text-4)', fontSize: 12,
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Calendar size={11} />
            Created {new Date(article.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <RefreshCw size={11} />
            Updated {new Date(article.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          {template && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-light)' }}>
              <Tag size={11} /> {template.name}
            </span>
          )}
        </div>

        {/* Template fields */}
        {template && templateFields.length > 0 && (
          <div style={{
            padding: '18px 20px', background: 'var(--surface-1)',
            borderRadius: 10, marginBottom: 28, border: '1px solid var(--border-1)',
          }}>
            <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14, fontWeight: 600 }}>
              {template.name}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
              {templateFields.map((f: any, idx: number) => (
                <div key={idx}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 4 }}>
                    {f.name}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, wordBreak: 'break-word' }}>
                    {templateData[f.name] || <span style={{ color: 'var(--text-4)', fontStyle: 'italic' }}>—</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Frontmatter properties */}
        {fmEntries.length > 0 && (
          <div style={{
            padding: '14px 18px', background: 'var(--surface-1)',
            borderRadius: 8, marginBottom: 28, border: '1px solid var(--border-0)',
            display: 'flex', flexWrap: 'wrap', gap: '12px 24px',
          }}>
            {fmEntries.map(([k, v], idx) => (
              <div key={idx}>
                <div style={{ fontSize: 10, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 2 }}>{k}</div>
                <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
        )}

        {/* Main content */}
        <div className="tiptap-content article-viewer-content" style={{ fontSize: 15, lineHeight: 1.85, color: 'var(--text-2)' }}>
          {article.content ? (
            <div
              className="tiptap"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          ) : (
            <div style={{
              padding: '48px', textAlign: 'center',
              border: '1px dashed var(--border-1)', borderRadius: 12,
              color: 'var(--text-4)', fontStyle: 'italic',
            }}>
              This article is empty. Click <strong style={{ color: 'var(--accent-light)', fontStyle: 'normal' }}>Edit</strong> to start writing.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}