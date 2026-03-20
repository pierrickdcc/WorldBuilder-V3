import { useState, useEffect, useRef, useCallback } from 'react';
import type { Article, Template } from '../types/electron';
import { TipTapEditor } from './TipTapEditor';
import { ArrowLeft, Save, Clock, Tag } from 'lucide-react';

interface EditorProps {
  article: Article;
  onSave: (article: Article) => Promise<void>;
  onBack?: () => void;
}

export function Editor({ article, onSave, onBack }: EditorProps) {
  const [title, setTitle] = useState(article.title);
  const [content, setContent] = useState(article.content);
  const [templateData, setTemplateData] = useState<Record<string, string>>({});
  const [frontmatter, setFrontmatter] = useState<Record<string, string>>({});
  const [templates, setTemplates] = useState<Template[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const editorRef = useRef<any>(null);
  const contentRef = useRef(content);
  const titleRef = useRef(title);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { contentRef.current = content; }, [content]);
  useEffect(() => { titleRef.current = title; }, [title]);

  useEffect(() => {
    setTitle(article.title);
    setContent(article.content);
    try { setTemplateData(JSON.parse(article.templateData || '{}')); } catch { setTemplateData({}); }
    try { setFrontmatter(JSON.parse(article.frontmatter || '{}')); } catch { setFrontmatter({}); }
    if (window.electronAPI) window.electronAPI.getTemplates().then(setTemplates);
  }, [article.id]);

  const doSave = useCallback(async () => {
    setSaveStatus('saving');
    try {
      await onSave({
        ...article,
        title: titleRef.current,
        content: contentRef.current,
        templateData: JSON.stringify(templateData),
        frontmatter: JSON.stringify(frontmatter),
        updatedAt: new Date().toISOString(),
      });
      setLastSaved(new Date());
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('idle');
    }
  }, [article, templateData, frontmatter, onSave]);

  // Debounced auto-save
  const scheduleAutoSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(doSave, 2000);
  }, [doSave]);

  useEffect(() => { return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); }; }, []);

  // Ctrl+S
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        doSave();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [doSave]);

  const handleEditorChange = useCallback((html: string) => {
    setContent(html);
    contentRef.current = html;
    scheduleAutoSave();
  }, [scheduleAutoSave]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    titleRef.current = e.target.value;
    scheduleAutoSave();
  };

  const template = templates.find(t => t.id === article.templateId);
  let templateFields: any[] = [];
  if (template) { try { templateFields = JSON.parse(template.fields); } catch { /* */ } }

  const fmEntries = Object.entries(frontmatter);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-1)', overflow: 'hidden',
    }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px',
        borderBottom: '1px solid var(--border-0)',
        background: 'var(--bg-0)', flexShrink: 0,
      }}>
        {onBack && (
          <button
            onClick={() => { doSave(); onBack(); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
              background: 'var(--surface-1)', border: '1px solid var(--border-1)',
              color: 'var(--text-2)', borderRadius: 6, cursor: 'pointer',
              fontSize: 12, fontWeight: 500, transition: 'all .15s',
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-2)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-1)'}
          >
            <ArrowLeft size={13} /> View
          </button>
        )}

        <div style={{ flex: 1 }} />

        {/* Template selector */}
        {templates.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag size={12} style={{ color: 'var(--text-4)' }} />
            <select
              value={article.templateId || ''}
              onChange={async e => {
                const newId = e.target.value || null;
                if (window.electronAPI) {
                  await window.electronAPI.updateArticle({ ...article, templateId: newId });
                  article.templateId = newId;
                  setTemplateData({});
                }
              }}
              style={{
                padding: '4px 10px', background: 'var(--surface-1)',
                border: '1px solid var(--border-1)', color: 'var(--text-2)',
                borderRadius: 5, fontSize: 12, cursor: 'pointer', outline: 'none',
              }}
            >
              <option value="">No template</option>
              {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
        )}

        {/* Save status */}
        <button
          onClick={doSave}
          disabled={saveStatus === 'saving'}
          style={{
            display: 'flex', alignItems: 'center', gap: 7, padding: '6px 16px',
            background: saveStatus === 'saved' ? 'rgba(16,185,129,.15)' : 'var(--accent)',
            border: '1px solid',
            borderColor: saveStatus === 'saved' ? 'rgba(16,185,129,.3)' : 'transparent',
            color: saveStatus === 'saved' ? 'var(--success)' : '#fff',
            borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: 'pointer',
            transition: 'all .2s', opacity: saveStatus === 'saving' ? .7 : 1,
          }}
        >
          <Save size={12} />
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved!' : 'Save'}
        </button>
      </div>

      {/* Content area */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
        <div style={{ width: '100%', maxWidth: 860, padding: '40px 48px 80px' }}>

          {/* Title */}
          <input
            value={title}
            onChange={handleTitleChange}
            placeholder="Article title…"
            style={{
              width: '100%', fontSize: 36, fontWeight: 700, fontFamily: 'var(--font-display)',
              color: 'var(--text-1)', background: 'transparent', border: 'none',
              outline: 'none', letterSpacing: '-.02em', lineHeight: 1.2,
              marginBottom: 8,
            }}
          />

          {/* Last saved */}
          {lastSaved && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-4)', marginBottom: 24 }}>
              <Clock size={11} />
              Last saved {lastSaved.toLocaleTimeString()}
            </div>
          )}

          {/* Frontmatter */}
          {fmEntries.length > 0 && (
            <div style={{
              padding: '14px 16px', background: 'var(--surface-1)',
              borderRadius: 8, border: '1px solid var(--border-1)', marginBottom: 24,
            }}>
              <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 10, fontWeight: 600 }}>
                Properties
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                {fmEntries.map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 10, color: 'var(--text-4)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '.08em' }}>{k}</div>
                    <input
                      value={v}
                      onChange={e => {
                        setFrontmatter(prev => ({ ...prev, [k]: e.target.value }));
                        scheduleAutoSave();
                      }}
                      style={{
                        width: '100%', padding: '5px 8px', background: 'var(--surface-2)',
                        border: '1px solid var(--border-1)', color: 'var(--text-1)',
                        borderRadius: 5, fontSize: 13, outline: 'none',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Template fields */}
          {template && templateFields.length > 0 && (
            <div style={{
              padding: '14px 16px', background: 'var(--surface-1)',
              borderRadius: 8, border: '1px solid var(--border-1)', marginBottom: 24,
            }}>
              <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 12, fontWeight: 600 }}>
                {template.name}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {templateFields.map((f: any, idx: number) => (
                  <div key={idx}>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4, fontWeight: 500 }}>{f.name}</div>
                    {f.type === 'longtext' ? (
                      <textarea
                        value={templateData[f.name] || ''}
                        onChange={e => { setTemplateData(prev => ({ ...prev, [f.name]: e.target.value })); scheduleAutoSave(); }}
                        style={{
                          width: '100%', padding: '7px 10px', background: 'var(--surface-2)',
                          border: '1px solid var(--border-1)', color: 'var(--text-1)',
                          borderRadius: 5, minHeight: 72, resize: 'vertical', fontSize: 13, outline: 'none',
                        }}
                      />
                    ) : (
                      <input
                        type={f.type === 'number' ? 'number' : 'text'}
                        value={templateData[f.name] || ''}
                        onChange={e => { setTemplateData(prev => ({ ...prev, [f.name]: e.target.value })); scheduleAutoSave(); }}
                        style={{
                          width: '100%', padding: '7px 10px', background: 'var(--surface-2)',
                          border: '1px solid var(--border-1)', color: 'var(--text-1)',
                          borderRadius: 5, fontSize: 13, outline: 'none',
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TipTap Editor */}
          <TipTapEditor
            content={content}
            onChange={handleEditorChange}
            editorRef={editorRef}
          />
        </div>
      </div>
    </div>
  );
}