import { useState, useEffect, useRef } from 'react';
import {
    FileText, Plus, Network, Upload, FolderPlus, FolderOpen, Folder,
    ChevronRight, ChevronDown, Settings, Map, Search, X, Check, Clock,
    Layout, Home, BookOpen, Trash2, Edit3, PenLine, Globe, Columns,
    BookMarked, Layers,
} from 'lucide-react';
import { Editor } from './Editor';
import { ArticleViewer } from './ArticleViewer';
import { NetworkView } from './NetworkView';
import { MapView } from './MapView';
import { TimelineView } from './TimelineView';
import { WhiteboardView } from './WhiteboardView';
import { TutorialView } from './TutorialView';
import { TemplateManager } from './Templatemanager';
import type { Article } from '../types/electron';
import type { Tab, ViewType } from '../App';

interface Props {
    articles: Article[];
    tabs: Tab[];
    activeTabId: string | null;
    editingArticles: Set<string>;
    onSelectTab: (id: string) => void;
    onCloseTab: (id: string) => void;
    onNewArticle: (categoryId?: string) => void;
    onSelectArticle: (id: string) => void;
    onSaveArticle: (a: Article) => Promise<void>;
    onDeleteArticle: (id: string) => Promise<void>;
    onSetEditMode: (id: string, editing: boolean) => void;
    onOpenTab: (type: ViewType, id: string, title: string) => void;
    onImportJson: () => Promise<void>;
    onGoHome: () => void;
    onReloadArticles: () => Promise<void>;
}

interface Category { id: string; name: string; parentId: string | null; }

function genId() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

const TAB_ICONS: Record<ViewType, React.ReactNode> = {
    article: <FileText size={11} />,
    graph: <Network size={11} />,
    map: <Map size={11} />,
    templates: <Layers size={11} />,
    timeline: <Clock size={11} />,
    whiteboard: <Layout size={11} />,
    tutorial: <BookOpen size={11} />,
};

export function StudioLayout({
    articles, tabs, activeTabId, editingArticles,
    onSelectTab, onCloseTab, onNewArticle, onSelectArticle,
    onSaveArticle, onDeleteArticle, onSetEditMode,
    onOpenTab, onImportJson, onGoHome,
}: Props) {
    const [cats, setCats] = useState<Category[]>([]);
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [search, setSearch] = useState('');
    const [creatingUnder, setCreatingUnder] = useState<string | false>(false);
    const [folderName, setFolderName] = useState('');
    const folderRef = useRef<HTMLInputElement>(null);
    const [ctx, setCtx] = useState<{ type: 'cat' | 'art'; id: string; x: number; y: number } | null>(null);
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameVal, setRenameVal] = useState('');
    const renameRef = useRef<HTMLInputElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const loadCats = async () => {
        if (window.electronAPI) setCats(await window.electronAPI.getCategories());
    };

    useEffect(() => { loadCats(); }, []);
    useEffect(() => { if (creatingUnder !== false && folderRef.current) folderRef.current.focus(); }, [creatingUnder]);
    useEffect(() => { if (renamingId && renameRef.current) renameRef.current.focus(); }, [renamingId]);

    useEffect(() => {
        const close = () => setCtx(null);
        window.addEventListener('mousedown', close);
        return () => window.removeEventListener('mousedown', close);
    }, []);

    // Keyboard shortcut: Ctrl+P to focus search
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
                e.preventDefault();
                searchRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const toggle = (id: string) => setExpanded(p => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s; });

    const submitFolder = async () => {
        const name = folderName.trim();
        if (name && window.electronAPI) {
            const id = genId();
            const parentId = (!creatingUnder || creatingUnder === 'root') ? null : creatingUnder as string;
            await window.electronAPI.createCategory({ id, name, parentId });
            await loadCats();
            setExpanded(p => { const s = new Set(p); s.add(id); if (parentId) s.add(parentId); return s; });
        }
        setCreatingUnder(false);
        setFolderName('');
    };

    const delCat = async (id: string) => {
        if (!confirm('Delete folder? Articles will move to root.')) return;
        await window.electronAPI?.deleteCategory(id);
        await loadCats();
        setCtx(null);
    };

    const delArt = async (id: string) => {
        if (!confirm('Delete this article permanently?')) return;
        await onDeleteArticle(id);
        setCtx(null);
    };

    const submitRename = async () => {
        if (renamingId && renameVal.trim()) {
            const art = articles.find(a => a.id === renamingId);
            if (art) await onSaveArticle({ ...art, title: renameVal.trim(), updatedAt: new Date().toISOString() });
        }
        setRenamingId(null);
    };

    const FolderInput = () => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 6px', margin: '2px 0' }}>
            <Folder size={12} color="var(--accent)" />
            <input
                ref={folderRef}
                value={folderName}
                onChange={e => setFolderName(e.target.value)}
                onKeyDown={e => {
                    if (e.key === 'Enter') submitFolder();
                    if (e.key === 'Escape') { setCreatingUnder(false); setFolderName(''); }
                }}
                placeholder="Folder name…"
                style={{
                    flex: 1, padding: '3px 7px',
                    background: 'rgba(var(--accent-rgb), 0.1)',
                    border: '1px solid rgba(var(--accent-rgb), 0.4)',
                    color: 'var(--text-1)', borderRadius: 4, fontSize: 12, outline: 'none',
                }}
            />
            <button onClick={submitFolder} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', display: 'flex' }}>
                <Check size={12} />
            </button>
            <button onClick={() => { setCreatingUnder(false); setFolderName(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', display: 'flex' }}>
                <X size={12} />
            </button>
        </div>
    );

    const Tree = ({ parentId = null, depth = 0 }: { parentId?: string | null; depth?: number }) => {
        const subCats = cats.filter(c => c.parentId === parentId);
        const arts = articles.filter(a => a.categoryId === parentId);
        return (
            <div style={{ paddingLeft: depth === 0 ? 0 : 14 }}>
                {subCats.map(cat => (
                    <div key={cat.id}>
                        <div
                            className="tree-row"
                            style={{
                                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 6px',
                                borderRadius: 4, cursor: 'pointer', userSelect: 'none',
                            }}
                            onClick={() => toggle(cat.id)}
                            onContextMenu={e => { e.preventDefault(); setCtx({ type: 'cat', id: cat.id, x: e.clientX, y: e.clientY }); }}
                        >
                            {expanded.has(cat.id) ? <ChevronDown size={10} style={{ flexShrink: 0, opacity: .45 }} /> : <ChevronRight size={10} style={{ flexShrink: 0, opacity: .45 }} />}
                            {expanded.has(cat.id) ? <FolderOpen size={12} color="var(--accent)" style={{ flexShrink: 0 }} /> : <Folder size={12} color="var(--accent)" style={{ flexShrink: 0 }} />}
                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-2)', fontWeight: 500 }}>
                                {cat.name}
                            </span>
                            <button className="tree-action" onClick={e => { e.stopPropagation(); onNewArticle(cat.id); }} title="New article">
                                <Plus size={10} />
                            </button>
                            <button className="tree-action" onClick={e => { e.stopPropagation(); setCreatingUnder(cat.id); setExpanded(p => new Set([...p, cat.id])); }} title="New subfolder">
                                <FolderPlus size={10} />
                            </button>
                        </div>
                        {expanded.has(cat.id) && (
                            <>
                                {creatingUnder === cat.id && <div style={{ paddingLeft: 14 }}><FolderInput /></div>}
                                <Tree parentId={cat.id} depth={depth + 1} />
                            </>
                        )}
                    </div>
                ))}
                {arts.map(art => (
                    <div
                        key={art.id}
                        className="tree-row art-row"
                        onClick={() => onSelectArticle(art.id)}
                        onContextMenu={e => { e.preventDefault(); setCtx({ type: 'art', id: art.id, x: e.clientX, y: e.clientY }); }}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: `4px 6px 4px ${depth === 0 ? '6px' : '20px'}`,
                            borderRadius: 4, cursor: 'pointer', marginBottom: 1,
                            background: art.id === activeTabId ? 'rgba(var(--accent-rgb), 0.12)' : 'transparent',
                            color: art.id === activeTabId ? 'var(--accent-light)' : 'var(--text-3)',
                            borderLeft: art.id === activeTabId ? '2px solid var(--accent)' : '2px solid transparent',
                        }}
                    >
                        <FileText size={11} style={{ flexShrink: 0, opacity: .5 }} />
                        {renamingId === art.id ? (
                            <input
                                ref={renameRef}
                                value={renameVal}
                                onChange={e => setRenameVal(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') setRenamingId(null); }}
                                onBlur={submitRename}
                                onClick={e => e.stopPropagation()}
                                style={{ flex: 1, background: 'rgba(var(--accent-rgb),.15)', border: '1px solid rgba(var(--accent-rgb),.4)', color: 'var(--text-1)', borderRadius: 3, fontSize: 12, padding: '1px 5px', outline: 'none' }}
                            />
                        ) : (
                            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>
                                {art.title || 'Untitled'}
                            </span>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    const activeTab = tabs.find(t => t.id === activeTabId);

    const renderContent = () => {
        if (!activeTab) return (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, color: 'var(--text-4)' }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, border: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-1)' }}>
                    <PenLine size={24} strokeWidth={1.2} />
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>Nothing open</div>
                    <div style={{ fontSize: 12, color: 'var(--text-4)', lineHeight: 1.7 }}>
                        Select an article from the sidebar<br />or create a new one below.
                    </div>
                </div>
                <button
                    onClick={() => onNewArticle()}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px',
                        background: 'var(--accent)', border: 'none', borderRadius: 8,
                        color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    }}
                >
                    <Plus size={14} /> New Article
                </button>
            </div>
        );

        if (activeTab.type === 'templates') return <TemplateManager />;
        if (activeTab.type === 'map') return <MapView articles={articles} onSelectArticle={onSelectArticle} />;
        if (activeTab.type === 'timeline') return <TimelineView articles={articles} onSelectArticle={onSelectArticle} />;
        if (activeTab.type === 'whiteboard') return <WhiteboardView articles={articles} onSelectArticle={onSelectArticle} onNewArticle={onNewArticle} />;
        if (activeTab.type === 'tutorial') return <TutorialView />;
        if (activeTab.type === 'graph') return <NetworkView articles={articles} onNodeClick={onSelectArticle} />;

        if (activeTab.type === 'article') {
            const art = articles.find(a => a.id === activeTab.id);
            if (!art) return (
                <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-4)', fontSize: 14 }}>
                    Article not found — it may have been deleted.
                </div>
            );
            return editingArticles.has(art.id)
                ? <Editor key={art.id} article={art} onSave={onSaveArticle} onBack={() => onSetEditMode(art.id, false)} />
                : <ArticleViewer key={art.id} article={art} onEdit={() => onSetEditMode(art.id, true)} />;
        }
        return null;
    };

    const searchResults = search.trim()
        ? articles.filter(a => a.title.toLowerCase().includes(search.toLowerCase()))
        : null;

    const toolButtons = [
        { icon: Network, label: 'Graph', action: () => onOpenTab('graph', 'graph-view', 'Knowledge Graph') },
        { icon: Layout, label: 'Board', action: () => onOpenTab('whiteboard', 'whiteboard-view', 'Concept Board') },
        { icon: Map, label: 'Map', action: () => onOpenTab('map', 'map-view', 'World Map') },
        { icon: Clock, label: 'Timeline', action: () => onOpenTab('timeline', 'timeline-view', 'Chronicles') },
        { icon: Settings, label: 'Templates', action: () => onOpenTab('templates', 'template-editor', 'Templates') },
        { icon: Upload, label: 'Import', action: onImportJson },
    ];

    return (
        <>
            <style>{`
        :root {
          --accent: #7c5cfc;
          --accent-rgb: 124, 92, 252;
          --accent-light: #b09fff;
          --accent-hover: #9278fd;

          --bg-0: #080810;
          --bg-1: #0d0d18;
          --bg-2: #121220;
          --surface-1: #181828;
          --surface-2: #1e1e30;
          --surface-3: #242438;

          --border-0: rgba(255,255,255,.04);
          --border-1: rgba(255,255,255,.08);
          --border-2: rgba(255,255,255,.12);

          --text-1: #f0eeff;
          --text-2: #b0a8e0;
          --text-3: #7a72a8;
          --text-4: #3d3858;

          --danger: #ef4444;
          --success: #10b981;

          --font-sans: 'DM Sans', 'Outfit', system-ui, sans-serif;
          --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
          --font-display: 'Sora', 'DM Sans', system-ui, sans-serif;
        }

        * { box-sizing: border-box; }
        *::-webkit-scrollbar { width: 4px; height: 4px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: var(--border-2); border-radius: 99px; }

        body { font-family: var(--font-sans); }

        .tree-row { transition: background .12s; }
        .tree-row:hover { background: var(--surface-1) !important; }

        .tree-action {
          background: none; border: none; color: var(--text-4);
          cursor: pointer; padding: 2px; border-radius: 3px;
          display: none; align-items: center; transition: color .12s;
        }
        .tree-action:hover { color: var(--accent) !important; }
        .tree-row:hover .tree-action { display: flex !important; }

        .art-row:hover { background: var(--surface-1) !important; }

        .tab-pill { transition: all .12s; }
        .tab-pill:hover { background: var(--surface-1) !important; }

        .tool-btn { transition: all .12s; }
        .tool-btn:hover {
          background: var(--surface-2) !important;
          border-color: rgba(var(--accent-rgb), .25) !important;
          color: var(--accent-light) !important;
        }

        .ctx-item { transition: background .1s; }
        .ctx-item:hover { background: var(--surface-2) !important; }
        .ctx-danger:hover { background: rgba(239,68,68,.1) !important; color: var(--danger) !important; }
      `}</style>

            {/* macOS drag region */}
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, height: 28, WebkitAppRegion: 'drag' } as any} />

            <div style={{
                display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden',
                background: 'var(--bg-0)', paddingTop: 28, fontFamily: 'var(--font-sans)',
            }}>
                {/* ══ SIDEBAR ═══════════════════════════════════════ */}
                <aside style={{
                    width: 240, flexShrink: 0,
                    display: 'flex', flexDirection: 'column',
                    borderRight: '1px solid var(--border-0)',
                    background: 'var(--bg-1)',
                    overflow: 'hidden',
                }}>

                    {/* Brand */}
                    <div style={{
                        padding: '12px 14px 10px',
                        borderBottom: '1px solid var(--border-0)',
                        display: 'flex', alignItems: 'center', gap: 10,
                    }}>
                        <div style={{
                            width: 28, height: 28, borderRadius: 7,
                            background: 'linear-gradient(135deg, var(--accent), #e879f9)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            <Globe size={14} color="#fff" />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-1)', letterSpacing: '.01em' }}>WorldForge</div>
                            <div style={{ fontSize: 10, color: 'var(--text-4)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Studio</div>
                        </div>
                        <button onClick={onGoHome} title="Home" style={{ background: 'none', border: 'none', color: 'var(--text-4)', cursor: 'pointer', padding: 3, borderRadius: 4, display: 'flex', transition: 'color .12s' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
                        ><Home size={13} /></button>
                    </div>

                    {/* Search */}
                    <div style={{ padding: '10px 10px 6px' }}>
                        <div style={{ position: 'relative' }}>
                            <Search size={11} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
                            <input
                                ref={searchRef}
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search articles… (⌘P)"
                                style={{
                                    width: '100%', padding: '7px 26px 7px 27px',
                                    background: 'var(--surface-1)',
                                    border: '1px solid var(--border-1)',
                                    color: 'var(--text-1)', borderRadius: 6, fontSize: 12, outline: 'none',
                                    transition: 'border-color .15s',
                                }}
                                onFocus={e => (e.target.style.borderColor = 'rgba(var(--accent-rgb), .4)')}
                                onBlur={e => (e.target.style.borderColor = 'var(--border-1)')}
                            />
                            {search && (
                                <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-4)', cursor: 'pointer', padding: 2, display: 'flex' }}>
                                    <X size={10} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Quick tools */}
                    <div style={{ padding: '4px 10px 8px', display: 'flex', flexWrap: 'wrap', gap: 3, borderBottom: '1px solid var(--border-0)' }}>
                        {toolButtons.map(({ icon: Icon, label, action }, i) => (
                            <button key={i} onClick={action} className="tool-btn" style={{
                                flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                                padding: '5px 6px', background: 'transparent',
                                border: '1px solid var(--border-0)', color: 'var(--text-4)',
                                borderRadius: 5, fontSize: 11, cursor: 'pointer',
                            }} title={label}>
                                <Icon size={11} strokeWidth={1.6} />
                                <span>{label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Explorer header */}
                    <div style={{ padding: '10px 12px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--text-4)', fontWeight: 600 }}>
                            Explorer
                        </span>
                        <div style={{ display: 'flex', gap: 2 }}>
                            {[
                                { icon: Plus, title: 'New Article', action: () => onNewArticle() },
                                { icon: FolderPlus, title: 'New Folder', action: () => { setCreatingUnder('root'); setFolderName(''); } },
                            ].map(({ icon: Icon, title, action }, i) => (
                                <button key={i} onClick={action} title={title}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-4)', cursor: 'pointer', padding: 4, borderRadius: 3, display: 'flex', transition: 'color .12s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
                                >
                                    <Icon size={12} />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* File tree */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '2px 8px 8px' }}>
                        {creatingUnder === 'root' && <FolderInput />}

                        {searchResults ? (
                            searchResults.length > 0 ? searchResults.map(a => (
                                <div key={a.id}
                                    onClick={() => { onSelectArticle(a.id); setSearch(''); }}
                                    className="art-row"
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 6, padding: '6px 8px',
                                        borderRadius: 4, cursor: 'pointer', fontSize: 12, marginBottom: 1,
                                        background: a.id === activeTabId ? 'rgba(var(--accent-rgb), .12)' : 'transparent',
                                        color: a.id === activeTabId ? 'var(--accent-light)' : 'var(--text-3)',
                                        borderLeft: a.id === activeTabId ? '2px solid var(--accent)' : '2px solid transparent',
                                    }}
                                >
                                    <FileText size={11} style={{ flexShrink: 0, opacity: .5 }} />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {a.title || 'Untitled'}
                                    </span>
                                </div>
                            )) : (
                                <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-4)', fontSize: 12 }}>
                                    No results for "{search}"
                                </div>
                            )
                        ) : <Tree />}
                    </div>

                    {/* Stats + help */}
                    <div style={{ padding: '8px 10px', borderTop: '1px solid var(--border-0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-4)' }}>
                            {articles.length} article{articles.length !== 1 ? 's' : ''}
                        </div>
                        <button
                            onClick={() => onOpenTab('tutorial', 'tutorial-view', 'Getting Started')}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 5, padding: '4px 9px',
                                background: 'transparent', border: '1px solid var(--border-1)',
                                color: 'var(--text-4)', borderRadius: 5, fontSize: 11, cursor: 'pointer', transition: 'all .15s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent-light)'; e.currentTarget.style.borderColor = 'rgba(var(--accent-rgb),.3)'; }}
                            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-4)'; e.currentTarget.style.borderColor = 'var(--border-1)'; }}
                        >
                            <BookMarked size={11} strokeWidth={1.5} /> Help
                        </button>
                    </div>
                </aside>

                {/* ══ MAIN AREA ══════════════════════════════════ */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden', background: 'var(--bg-1)' }}>

                    {/* Tab bar */}
                    <div style={{
                        display: 'flex', alignItems: 'stretch',
                        background: 'var(--bg-0)',
                        borderBottom: '1px solid var(--border-0)',
                        flexShrink: 0, height: 36, overflowX: 'auto', overflowY: 'hidden',
                    }}>
                        {tabs.map(tab => {
                            const active = tab.id === activeTabId;
                            return (
                                <div
                                    key={tab.id}
                                    className="tab-pill"
                                    onClick={() => onSelectTab(tab.id)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 6, padding: '0 14px',
                                        background: active ? 'var(--bg-1)' : 'transparent',
                                        borderRight: '1px solid var(--border-0)',
                                        borderTop: active ? '1px solid var(--accent)' : '1px solid transparent',
                                        color: active ? 'var(--text-1)' : 'var(--text-4)',
                                        cursor: 'pointer', fontSize: 12, minWidth: 100, maxWidth: 180,
                                        flexShrink: 0, whiteSpace: 'nowrap',
                                    }}
                                >
                                    <span style={{ opacity: .6, display: 'flex', alignItems: 'center' }}>
                                        {TAB_ICONS[tab.type]}
                                    </span>
                                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{tab.title}</span>
                                    <button
                                        onClick={e => { e.stopPropagation(); onCloseTab(tab.id); }}
                                        style={{
                                            background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
                                            padding: 2, borderRadius: 3, display: 'flex', alignItems: 'center',
                                            opacity: .4, transition: 'opacity .1s, color .1s', flexShrink: 0,
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.color = 'var(--danger)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.opacity = '.4'; e.currentTarget.style.color = 'inherit'; }}
                                    >
                                        <X size={11} />
                                    </button>
                                </div>
                            );
                        })}

                        {/* New tab button */}
                        <button
                            onClick={() => onNewArticle()}
                            title="New article"
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                padding: '0 14px', background: 'transparent', border: 'none',
                                borderRight: '1px solid var(--border-0)',
                                color: 'var(--text-4)', cursor: 'pointer', flexShrink: 0, transition: 'all .12s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'rgba(var(--accent-rgb),.06)'; }}
                            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-4)'; e.currentTarget.style.background = 'transparent'; }}
                        >
                            <Plus size={13} />
                        </button>

                        {/* Right-side actions */}
                        {tabs.length === 0 && (
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', paddingLeft: 12, color: 'var(--text-4)', fontSize: 11 }}>
                                Press <kbd style={{ margin: '0 5px', padding: '2px 6px', background: 'var(--surface-1)', border: '1px solid var(--border-2)', borderRadius: 3, fontFamily: 'var(--font-mono)', fontSize: 10 }}>⌘K</kbd> to search
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, overflow: 'hidden', position: 'relative', background: 'var(--bg-1)' }}>
                        {renderContent()}
                    </div>
                </div>
            </div>

            {/* Context menu */}
            {ctx && (
                <div
                    style={{
                        position: 'fixed', left: ctx.x, top: ctx.y, zIndex: 9999,
                        background: 'var(--bg-2)', border: '1px solid var(--border-2)',
                        borderRadius: 10, padding: '4px 0', minWidth: 165,
                        boxShadow: '0 16px 48px rgba(0,0,0,.7)',
                    }}
                    onClick={e => e.stopPropagation()}
                    onMouseDown={e => e.stopPropagation()}
                >
                    {ctx.type === 'cat' ? (
                        <>
                            <CtxItem icon={FolderPlus} label="New Subfolder" onClick={() => {
                                setCreatingUnder(ctx.id);
                                setExpanded(p => new Set([...p, ctx.id]));
                                setCtx(null);
                            }} />
                            <CtxItem icon={Plus} label="New Article Here" onClick={() => { onNewArticle(ctx.id); setCtx(null); }} />
                            <div style={{ borderTop: '1px solid var(--border-1)', margin: '4px 0' }} />
                            <CtxItem icon={Trash2} label="Delete Folder" onClick={() => delCat(ctx.id)} danger />
                        </>
                    ) : (
                        <>
                            <CtxItem icon={Edit3} label="Rename" onClick={() => {
                                const a = articles.find(a => a.id === ctx.id);
                                if (a) { setRenamingId(a.id); setRenameVal(a.title); }
                                setCtx(null);
                            }} />
                            <CtxItem icon={Columns} label="Open in new view" onClick={() => { onSelectArticle(ctx.id); setCtx(null); }} />
                            <div style={{ borderTop: '1px solid var(--border-1)', margin: '4px 0' }} />
                            <CtxItem icon={Trash2} label="Delete Article" onClick={() => delArt(ctx.id)} danger />
                        </>
                    )}
                </div>
            )}
        </>
    );
}

function CtxItem({ icon: Icon, label, onClick, danger }: { icon: any; label: string; onClick: () => void; danger?: boolean }) {
    return (
        <div
            className={`ctx-item${danger ? ' ctx-danger' : ''}`}
            onClick={onClick}
            style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '8px 14px',
                cursor: 'pointer', fontSize: 12,
                color: danger ? 'var(--danger)' : 'var(--text-2)',
            }}
        >
            <Icon size={12} /> {label}
        </div>
    );
}