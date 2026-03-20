import { useState, useEffect, useRef, useCallback } from 'react';
import type { Article, Template } from '../types/electron';
import { semanticSearch } from '../services/semanticSearch';
import { TipTapEditor } from './TipTapEditor';
import { ArrowLeft } from 'lucide-react';
import { FrontmatterEditor } from './FrontmatterEditor';
import { TableOfContents } from './TableOfContents';

interface EditorProps {
  article: Article;
  onSave: (article: Article) => void;
  onBack?: () => void;
}

export function Editor({ article, onSave, onBack }: EditorProps) {
  const [title, setTitle] = useState(article.title);
  const [content, setContent] = useState(article.content);
  const [suggestions, setSuggestions] = useState<Array<{id: string, title: string, score: number}>>([]);
  const [templateData, setTemplateData] = useState<Record<string, string>>({});
  const [frontmatter, setFrontmatter] = useState<Record<string, string>>({});
  const [templates, setTemplates] = useState<Template[]>([]);
  const editorRef = useRef<any>(null);
  const contentRef = useRef(content);

  // Keep ref in sync for debounced save
  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  // Sync state when article prop changes
  useEffect(() => {
    setTitle(article.title);
    setContent(article.content);
    setSuggestions([]);

    try {
      setTemplateData(JSON.parse(article.templateData || '{}'));
    } catch {
      setTemplateData({});
    }

    try {
      setFrontmatter(JSON.parse(article.frontmatter || '{}'));
    } catch {
      setFrontmatter({});
    }

    if (window.electronAPI) {
      window.electronAPI.getTemplates().then(setTemplates);
    }
  }, [article.id]);

  const handleSave = useCallback(() => {
    onSave({
      ...article,
      title,
      content: contentRef.current,
      categoryId: article.categoryId,
      templateId: article.templateId,
      templateData: JSON.stringify(templateData),
      frontmatter: JSON.stringify(frontmatter),
      updatedAt: new Date().toISOString()
    });
  }, [title, article, templateData, frontmatter, onSave]);

  // Auto-save on blur of title
  const handleTitleBlur = () => handleSave();

  // TipTap content change handler
  const handleEditorChange = useCallback((html: string, _text: string) => {
    setContent(html);
    contentRef.current = html;
  }, []);

  // AI suggestion context from TipTap
  const handleSuggestionMatch = useCallback(async (context: string) => {
    if (context.trim().length > 20) {
      const results = await semanticSearch.search(context, 3);
      const filtered = results.filter((r: any) => r.id !== article.id);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  }, [article.id]);

  // Debounced auto-save every 3s
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSave();
    }, 3000);
    return () => clearTimeout(timer);
  }, [content, title, templateData, frontmatter]);

  // Insert AI link into editor
  const insertLink = (linkTitle: string) => {
    if (editorRef.current) {
      editorRef.current.commands.insertContent(` [[${linkTitle}]] `);
    }
    setSuggestions([]);
  };

  // Render custom fields based on selected template
  const renderTemplateFields = () => {
    if (!article.templateId) return null;
    const template = templates.find(t => t.id === article.templateId);
    if (!template) return null;

    let fields: any[] = [];
    try {
       fields = JSON.parse(template.fields);
    } catch { return null; }

    return (
      <div style={{ padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '8px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
        <h3 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {template.name} Data
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {fields.map((f: any, idx: number) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-muted)' }}>{f.name}</label>
              {f.type === 'longtext' ? (
                <textarea
                  value={templateData[f.name] || ''}
                  onChange={(e) => setTemplateData({ ...templateData, [f.name]: e.target.value })}
                  onBlur={handleSave}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '10px', borderRadius: '6px', minHeight: '80px', resize: 'vertical' }}
                />
              ) : (
                <input
                  type={f.type === 'number' ? 'number' : 'text'}
                  value={templateData[f.name] || ''}
                  onChange={(e) => setTemplateData({ ...templateData, [f.name]: e.target.value })}
                  onBlur={handleSave}
                  style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', padding: '10px', borderRadius: '6px' }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      flex: 1,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(135deg, var(--bg-primary) 0%, rgba(18,16,28,0.9) 100%)',
    }}>
      <div style={{ padding: '40px 60px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        {onBack && (
          <button
            onClick={() => { handleSave(); onBack(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
              marginBottom: '24px',
              width: 'fit-content',
              transition: 'all 0.2s ease',
              backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-tertiary)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            <ArrowLeft size={16} /> Back to Read
          </button>
        )}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(139, 92, 246, 0.3)'
        }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            placeholder="Article Title..."
            style={{
              fontSize: '42px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              width: '100%',
              letterSpacing: '-0.02em',
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
              fontFamily: 'var(--font-family)',
            }}
          />
          {templates.length > 0 && (
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
               <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Template:</span>
               <select
                 value={article.templateId || ''}
                 onChange={(e) => {
                   const newId = e.target.value || null;
                   if (window.electronAPI) {
                     window.electronAPI.updateArticle({ ...article, templateId: newId });
                     article.templateId = newId;
                     setTemplateData({});
                   }
                 }}
                 style={{ padding: '6px 10px', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
               >
                 <option value="">None</option>
                 {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
               </select>
             </div>
          )}
        </div>

        <FrontmatterEditor data={frontmatter} onChange={setFrontmatter} onBlur={handleSave} />

        {renderTemplateFields()}

        {/* TipTap WYSIWYG Editor */}
        <div style={{
          display: 'flex',
          flexDirection: 'row',
          flex: 1,
          minHeight: '400px',
          gap: '32px',
          background: 'var(--bg-secondary)',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          overflow: 'hidden'
        }}>
          <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
            <TipTapEditor 
              content={content}
              onChange={handleEditorChange}
              onSuggestionMatch={handleSuggestionMatch}
              editorRef={editorRef}
            />
            
            {/* Semantic AI Suggestions Popup */}
            {suggestions.length > 0 && (
              <div style={{
                position: 'absolute',
                bottom: '24px',
                right: '24px',
                backgroundColor: 'rgba(30,25,45,0.95)',
                border: '1px solid var(--border-highlight)',
                borderRadius: '12px',
                padding: '16px',
                width: '320px',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                color: 'var(--text-primary)',
                zIndex: 10,
                backdropFilter: 'blur(10px)'
              }}>
                <div style={{ fontSize: '13px', color: 'var(--accent-color)', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>✨</span> AI Link Suggestions
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.4 }}>
                  Based on context, consider linking to:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {suggestions.map(s => (
                    <button
                      key={s.id}
                      onClick={() => insertLink(s.title)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255,255,255,0.1)',
                        cursor: 'pointer',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-family)',
                        fontSize: '14px',
                        textAlign: 'left',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
                        e.currentTarget.style.borderColor = 'var(--accent-color)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>{s.title}</span>
                      <span style={{ fontSize: '11px', color: 'var(--accent-secondary)', fontWeight: 600 }}>M: {s.score.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ width: '280px', borderLeft: '1px solid var(--border-color)', background: 'var(--bg-secondary)' }}>
            <TableOfContents contentHtml={content} />
          </div>
        </div>
      </div>
    </div>
  );
}
