import { useState, useEffect, useRef } from 'react';
import {
    FileText, Plus, Network, Upload, FolderPlus, FolderOpen, Folder,
    ChevronRight, ChevronDown, Settings, Map, Search, X, Check, Clock,
    Layout, Home, BookOpen, Trash2, Edit3, PenLine,
} from 'lucide-react';
import { Editor } from './Editor';
import { ArticleViewer } from './ArticleViewer';
import { NetworkView } from './NetworkView';
import { MapView } from './MapView';
import { TimelineView } from './TimelineView';
import { WhiteboardView } from './WhiteboardView';
import { TutorialView } from './TutorialView';
import { TemplateManager } from './TemplateManager';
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

const UNIV_COLORS = ['#8b6fff', '#34d399', '#f97316', '#38bdf8', '#e879f9', '#f43f5e', '#fbbf24'];

function genId() { return Math.random().toString(36).substr(2, 9) + Date.now().toString(36); }

export function StudioLayout({
    articles, tabs, activeTabId, editingArticles,
    onSelectTab, onCloseTab, onNewArticle, onSelectArticle,
    onSaveArticle, onDeleteArticle, onSetEditMode,
    onOpenTab, onImportJson, onGoHome,
}: Props) {
    const [cats, setCats] = useState<Category[]>([]);
    const [expanded, setExpanded] = useState<Set<string>>(new Set());
    const [search, setSearch] = useState('');
    const [creatingUnder, setCreatingUnder] = useState<string | null>(null);
    const [folderName, setFolderName] = useState('');
    const folderRef = useRef<HTMLInputElement>(null);
    const [ctx, setCtx] = useState<{ type: 'cat' | 'art'; id: string; x: number; y: number } | null>(null);
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameVal, setRenameVal] = useState('');
    const renameRef = useRef<HTMLInputElement>(null);

    const [universes, setUniverses] = useState(() => {
        try { return JSON.parse(localStorage.getItem('wb_universes') || 'null') || [{ id: 'default', name: 'My Universe', color: '#8b6fff' }]; }
        catch { return [{ id: 'default', name: 'My Universe', color: '#8b6fff' }]; }
    });
    const [activeUniv, setActiveUniv] = useState(() => localStorage.getItem('wb_active_univ') || 'default');
    const [showUnivMenu, setShowUnivMenu] = useState(false);
    const [creatingUniv, setCreatingUniv] = useState(false);
    const [univName, setUnivName] = useState('');
    const univRef = useRef<HTMLInputElement>(null);

    const saveUniverses = (u: typeof universes) => {
        setUniverses(u);
        try { localStorage.setItem('wb_universes', JSON.stringify(u)); } catch { }
    };
    const switchUniv = (id: string) => {
        setActiveUniv(id);
        try { localStorage.setItem('wb_active_univ', id); } catch { }
        setShowUnivMenu(false);
    };

    const loadCats = async () => { if (window.electronAPI) setCats(await window.electronAPI.getCategories()); };
    useEffect(() => { loadCats(); }, []);

    useEffect(() => { if (creatingUnder !== null && folderRef.current) folderRef.current.focus(); }, [creatingUnder]);
    useEffect(() => { if (creatingUniv && univRef.current) univRef.current.focus(); }, [creatingUniv]);
    useEffect(() => { if (renamingId && renameRef.current) renameRef.current.focus(); }, [renamingId]);
    useEffect(() => {
        const fn = (e: MouseEvent) => {
            setCtx(null);
            const t = e.target as HTMLElement;
            if (!t.closest('.univ-menu')) setShowUnivMenu(false);
        };
        window.addEventListener('mousedown', fn);
        return () => window.removeEventListener('mousedown', fn);
    }, []);

    const toggle = (id: string) => setExpanded(p => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s; });

    const submitFolder = async () => {
        const name = folderName.trim();
        if (name && window.electronAPI) {
            const id = genId();
            const parentId = creatingUnder === 'root' ? null : (creatingUnder as string | null);
            await window.electronAPI.createCategory({ id, name, parentId });
            await loadCats();
            setExpanded(p => { const s = new Set(p); s.add(id); if (parentId) s.add(parentId); return s; });
        }
        setCreatingUnder(null); setFolderName('');
    };

    const delCat = async (id: string) => {
        if (!confirm('Delete folder? Articles will move to root.')) return;
        await window.electronAPI?.deleteCategory(id);
        await loadCats(); setCtx(null);
    };

    const delArt = async (id: string) => {
        if (!confirm('Delete this article permanently?')) return;
        await onDeleteArticle(id); setCtx(null);
    };

    const submitRename = async () => {
        if (renamingId && renameVal.trim()) {
            const art = articles.find(a => a.id === renamingId);
            if (art) await onSaveArticle({ ...art, title: renameVal.trim(), updatedAt: new Date().toISOString() });
        }
        setRenamingId(null);
    };

    // ── Folder input component ────────────────────────────────────
    const FolderInput = () => (
        <div style= {{ display:'flex', alignItems:'center', gap:5, padding:'4px 6px', marginBottom:2 }
}>
    <Folder size={ 12 } color = "#8b6fff" />
        <input ref={ folderRef } value = { folderName } onChange = { e=> setFolderName(e.target.value) }
onKeyDown = { e=>{ if (e.key === 'Enter') submitFolder(); if (e.key === 'Escape') { setCreatingUnder(null); setFolderName(''); } }}
placeholder = "Folder name…"
style = {{ flex: 1, padding: '3px 7px', background: 'rgba(139,111,255,.1)', border: '1px solid rgba(139,111,255,.4)', color: '#e2deff', borderRadius: 4, fontSize: 12, outline: 'none', fontFamily: 'inherit' }}
      />
    < button onClick = { submitFolder } style = {{ background: 'none', border: 'none', color: '#8b6fff', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}> <Check size={ 11 } /></button >
        <button onClick={ () => { setCreatingUnder(null); setFolderName(''); } } style = {{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}> <X size={ 11 } /></button >
            </div>
  );

// ── Tree ──────────────────────────────────────────────────────
const Tree = ({ parentId = null, depth = 0 }: { parentId?: string | null; depth?: number }) => {
    const subCats = cats.filter(c => c.parentId === parentId);
    const arts = articles.filter(a => a.categoryId === parentId);
    return (
        <div style= {{ paddingLeft: depth === 0 ? 0 : 12 }
}>
{
    subCats.map(cat => (
        <div key= { cat.id } >
        <div
              style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 6px', borderRadius: 4, cursor: 'pointer', color: '#7068a0', fontSize: 12, fontWeight: 500, userSelect: 'none', transition: 'background .1s', position: 'relative' }}
onClick = {()=> toggle(cat.id)}
onMouseEnter = { e=> e.currentTarget.style.background = 'rgba(255,255,255,.04)' }
onMouseLeave = { e=> e.currentTarget.style.background = 'transparent' }
onContextMenu = { e=>{ e.preventDefault(); setCtx({ type: 'cat', id: cat.id, x: e.clientX, y: e.clientY }); }}
            >
    { expanded.has(cat.id) ? <ChevronDown size={ 10 } style = {{ opacity: .4, flexShrink: 0 }}/>:<ChevronRight size={10} style={{opacity:.4,flexShrink:0}}/ >}
{ expanded.has(cat.id) ? <FolderOpen size={ 12 } color = "#8b6fff" style = {{ flexShrink: 0 } } />:<Folder size={12} color="#8b6fff" style={{flexShrink:0}}/ >}
<span style={ { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }> { cat.name } </span>
    </div>
{
    expanded.has(cat.id) && (
        <>
        { creatingUnder === cat.id && <div style={ { paddingLeft: 12 } }> <FolderInput/></div >}
<Tree parentId={ cat.id } depth = { depth+ 1}/>
    </>
            )}
</div>
        ))}
{
    arts.map(art => (
        <div key= { art.id }
            onClick = {()=> onSelectArticle(art.id)}
onContextMenu = { e=>{ e.preventDefault(); setCtx({ type: 'art', id: art.id, x: e.clientX, y: e.clientY }); }}
style = {{
    display: 'flex', alignItems: 'center', gap: 5,
        padding: `4px 6px 4px ${depth === 0 ? '6px' : '18px'}`,
            borderRadius: 4, cursor: 'pointer', fontSize: 12, marginBottom: 1,
                background: art.id === activeTabId ? 'rgba(139,111,255,.12)' : 'transparent',
                    color: art.id === activeTabId ? '#c4b5fd' : '#5c5880',
                        borderLeft: art.id === activeTabId ? '2px solid #8b6fff' : '2px solid transparent',
                            transition: 'all .1s',
            }}
onMouseEnter = { e=>{ if (art.id !== activeTabId) e.currentTarget.style.background = 'rgba(255,255,255,.03)'; }}
onMouseLeave = { e=>{ if (art.id !== activeTabId) e.currentTarget.style.background = 'transparent'; }}
          >
    <FileText size={ 11 } style = {{ flexShrink: 0, opacity: .45 }}/>
{
    renamingId === art.id ? (
        <input ref= { renameRef } value = { renameVal } onChange = { e=> setRenameVal(e.target.value) }
    onKeyDown = { e=>{ if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') setRenamingId(null); }
}
onBlur = { submitRename } onClick = { e=> e.stopPropagation() }
style = {{ flex: 1, background: 'rgba(139,111,255,.15)', border: '1px solid rgba(139,111,255,.4)', color: '#e2deff', borderRadius: 3, fontSize: 12, padding: '1px 5px', outline: 'none', fontFamily: 'inherit' }}
              />
            ) : (
    <span style= {{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}> { art.title || 'Untitled' } </span>
            )}
</div>
        ))}
</div>
    );
  };

const activeTab = tabs.find(t => t.id === activeTabId);
const univ = universes.find((u: any) => u.id === activeUniv);

// ── Content ───────────────────────────────────────────────────
const renderContent = () => {
    if (!activeTab) return (
        <div style= {{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#2e2b48', padding: 40 }
}>
    <PenLine size={ 32 } strokeWidth = { 1} />
        <div style={ { textAlign: 'center' } }>
            <div style={ { fontSize: 15, fontWeight: 500, color: '#3d3860', marginBottom: 6, fontFamily: '"DM Sans",system-ui' } }> Nothing open yet </div>
                < div style = {{ fontSize: 12, color: '#2e2b48', lineHeight: 1.7, fontFamily: '"DM Sans",system-ui' }}>
                    Create a new article with the < strong style = {{ color: '#5040a0' }}> +</strong> button,<br/ >
                        or select one from the sidebar.
          </div>
                            </div>
                            < button onClick = {()=> onNewArticle()} style = {{
    display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px', marginTop: 4,
        background: 'rgba(139,111,255,.12)', border: '1px solid rgba(139,111,255,.28)',
            borderRadius: 6, color: '#a78bfa', fontSize: 13, cursor: 'pointer',
                transition: 'all .18s', fontFamily: '"DM Sans",system-ui',
        }} onMouseEnter = { e=> e.currentTarget.style.background = 'rgba(139,111,255,.22)' } onMouseLeave = { e=> e.currentTarget.style.background = 'rgba(139,111,255,.12)' } >
    <Plus size={ 14 }/> New Article
        </button>
        </div>
    );
if (activeTab.type === 'templates') return <TemplateManager/>;
if (activeTab.type === 'map') return <MapView articles={ articles } onSelectArticle = { onSelectArticle } />;
if (activeTab.type === 'timeline') return <TimelineView articles={ articles } onSelectArticle = { onSelectArticle } />;
if (activeTab.type === 'whiteboard') return <WhiteboardView articles={ articles } onSelectArticle = { onSelectArticle } onNewArticle = { onNewArticle } />;
if (activeTab.type === 'tutorial') return <TutorialView/>;
if (activeTab.type === 'graph') return <NetworkView articles={ articles } onNodeClick = { onSelectArticle } />;
if (activeTab.type === 'article') {
    const art = articles.find(a => a.id === activeTab.id);
    if (!art) return (
        <div style= {{ padding: 48, textAlign: 'center', color: '#504d6e', fontFamily: '"DM Sans",system-ui' }
}>
    Article not found.It may have been deleted.
        </div>
      );
return editingArticles.has(art.id)
    ? <Editor key={ art.id } article = { art } onSave = { onSaveArticle } onBack = {()=> onSetEditMode(art.id, false)}/>
        : <ArticleViewer key={ art.id } article = { art } onEdit = {()=> onSetEditMode(art.id, true)}/>;
    }
return null;
  };

const searchResults = search.trim() ? articles.filter(a => a.title.toLowerCase().includes(search.toLowerCase())) : null;

return (
    <>
    <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { display: none; }
        .sb-btn { transition: all .12s; }
        .sb-btn:hover { background: rgba(255,255,255,.05) !important; color: #c4b5fd !important; border-color: rgba(139,111,255,.22) !important; }
        .tab-item { transition: all .12s; }
        .tab-item:hover { background: rgba(255,255,255,.04) !important; }
        .icon-btn { transition: color .1s; }
        .icon-btn:hover { color: #8b6fff !important; }
        .univ-row { transition: background .1s; }
        .univ-row:hover { background: rgba(255,255,255,.05) !important; }
      `}</style>

    < div style = {{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: '#0b0b14', paddingTop: 28, fontFamily: '"DM Sans",system-ui,sans-serif' }}>
        {/* macOS drag region */ }
        < div style = {{ position: 'fixed', top: 0, left: 0, right: 0, height: 28, WebkitAppRegion: 'drag' } as any}/>

{/* ══ SIDEBAR ═══════════════════════════════════════════════════ */ }
<aside style={ { width: 236, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255,255,255,.055)', background: '#090912', overflow: 'hidden' } }>

    {/* Universe switcher */ }
    < div style = {{ padding: '10px 10px 8px', borderBottom: '1px solid rgba(255,255,255,.05)', position: 'relative' }}>
        <button onClick={ () => setShowUnivMenu(v => !v) } style = {{
    width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '7px 9px', borderRadius: 6,
        background: 'rgba(139,111,255,.07)', border: '1px solid rgba(139,111,255,.14)',
            color: '#e2deff', cursor: 'pointer', textAlign: 'left', transition: 'background .15s',
            }} onMouseEnter = { e=> e.currentTarget.style.background = 'rgba(139,111,255,.12)' } onMouseLeave = { e=> e.currentTarget.style.background = 'rgba(139,111,255,.07)' } >
    <div style={ { width: 8, height: 8, borderRadius: '50%', background: univ?.color || '#8b6fff', flexShrink: 0, boxShadow: `0 0 5px ${univ?.color || '#8b6fff'}` } }/>
        < span style = {{ flex: 1, fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}> { univ?.name|| 'My Universe'}</span>
            < ChevronDown size = { 10} style = {{ opacity: .4, transition: 'transform .2s', transform: showUnivMenu ? 'rotate(180deg)' : 'none' }}/>
                </button>

{
    showUnivMenu && (
        <div className="univ-menu" style = {{ position: 'absolute', top: '100%', left: 10, right: 10, zIndex: 200, background: '#111122', border: '1px solid rgba(255,255,255,.08)', borderRadius: 8, overflow: 'hidden', boxShadow: '0 8px 28px rgba(0,0,0,.55)', marginTop: 4 }
}>
{
    universes.map((u: any) => (
        <div key= { u.id } className = "univ-row" style = {{ display: 'flex', alignItems: 'center', gap: 9, padding: '8px 12px', cursor: 'pointer', background: u.id === activeUniv ? 'rgba(255,255,255,.04)' : 'transparent' }} onClick = {()=> switchUniv(u.id)}>
            <div style={ { width: 7, height: 7, borderRadius: '50%', background: u.color, flexShrink: 0 } }/>
                < span style = {{ flex: 1, fontSize: 12, color: '#b0a8d8' }}> { u.name } </span>
{ u.id === activeUniv && <Check size={ 10 } color = "#8b6fff" />}
</div>
                ))}
<div style={ { borderTop: '1px solid rgba(255,255,255,.05)', margin: '3px 0' } }/>
{
    creatingUniv ? (
        <div style= {{ display: 'flex', gap: 5, padding: '6px 10px', alignItems: 'center' }
}>
    <input ref={ univRef } value = { univName } onChange = { e=> setUnivName(e.target.value) }
onKeyDown = { e=>{
    if (e.key === 'Enter' && univName.trim()) {
        const id = genId(); const color = UNIV_COLORS[universes.length % UNIV_COLORS.length];
        saveUniverses([...universes, { id, name: univName.trim(), color }]);
        switchUniv(id); setCreatingUniv(false); setUnivName('');
    }
    if (e.key === 'Escape') { setCreatingUniv(false); setUnivName(''); }
}}
placeholder = "Universe name…"
style = {{ flex: 1, padding: '4px 7px', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(139,111,255,.3)', color: '#e2deff', borderRadius: 4, fontSize: 12, outline: 'none', fontFamily: 'inherit' }}
                    />
    < button onClick = {()=> { setCreatingUniv(false); setUnivName(''); }} style = {{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', display: 'flex', alignItems: 'center' }}> <X size={ 11 } /></button >
        </div>
                ) : (
    <div onClick= {()=> setCreatingUniv(true)} className = "univ-row" style = {{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', cursor: 'pointer', color: '#504d6e', fontSize: 12, transition: 'color .1s' }}
onMouseEnter = { e=> e.currentTarget.style.color = '#8b6fff' } onMouseLeave = { e=> e.currentTarget.style.color = '#504d6e' } >
    <Plus size={ 11 }/> New Universe
        </div>
                )}
</div>
            )}
</div>

{/* Search */ }
<div style={ { padding: '8px 10px 4px' } }>
    <div style={ { position: 'relative' } }>
        <Search size={ 11 } style = {{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#504d6e', pointerEvents: 'none' }}/>
            < input value = { search } onChange = { e=> setSearch(e.target.value) } placeholder = "Search articles…" style = {{
    width: '100%', padding: '6px 26px 6px 26px', background: 'rgba(255,255,255,.03)',
        border: '1px solid rgba(255,255,255,.055)', color: '#c4b5fd', borderRadius: 5, fontSize: 12, outline: 'none',
            transition: 'border-color .15s', fontFamily: 'inherit',
              }} onFocus = { e=> e.target.style.borderColor = 'rgba(139,111,255,.35)' } onBlur = { e=> e.target.style.borderColor = 'rgba(255,255,255,.055)' } />
    { search && <button onClick={ () => setSearch('') } style = {{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}> <X size={ 10 } /></button >}
</div>
    </div>

{/* Quick tools */ }
<div style={ { padding: '4px 10px 6px', display: 'flex', flexWrap: 'wrap', gap: 3, borderBottom: '1px solid rgba(255,255,255,.05)' } }>
    {([
        { icon: Network, label: 'Graph', action: () => onOpenTab('graph', 'graph-view', 'Knowledge Graph') },
        { icon: Layout, label: 'Board', action: () => onOpenTab('whiteboard', 'whiteboard-view', 'Concept Board') },
        { icon: Map, label: 'Map', action: () => onOpenTab('map', 'map-view', 'World Map') },
        { icon: Clock, label: 'Timeline', action: () => onOpenTab('timeline', 'timeline-view', 'Chronicles') },
        { icon: Settings, label: 'Templates', action: () => onOpenTab('templates', 'template-editor', 'Templates') },
        { icon: Upload, label: 'Import', action: onImportJson },
    ] as const).map(({ icon: Icon, label, action }, i) => (
        <button key= { i } onClick = { action } className = "sb-btn" style = {{
        flex: '1 1 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
        padding: '4px 5px', background: 'transparent', border: '1px solid rgba(255,255,255,.05)',
        color: '#504d6e', borderRadius: 4, fontSize: 11, cursor: 'pointer',
    }} title = { label } >
    <Icon size={ 11} strokeWidth = { 1.5} /> { label }
    </button>
    ))}
</div>

{/* Explorer header */ }
<div style={ { padding: '8px 10px 4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' } }>
    <span style={ { fontSize: 10, letterSpacing: '.13em', textTransform: 'uppercase', color: '#3d3860', fontWeight: 600 } }> Explorer </span>
        < div style = {{ display: 'flex', gap: 1 }}>
        {
            [
                { icon: Plus, title: 'New Article', action: () => onNewArticle() },
                { icon: FolderPlus, title: 'New Folder', action: () => { setCreatingUnder('root'); setFolderName(''); } },
                { icon: Home, title: 'Home', action: onGoHome },
              ].map(({ icon: Icon, title, action }, i) => (
                    <button key= { i } onClick = { action } title = { title } className = "icon-btn" style = {{ background: 'none', border: 'none', color: '#3d3860', cursor: 'pointer', padding: 4, borderRadius: 3, display: 'flex', alignItems: 'center' }} >
            <Icon size={ 12 }/>
                </button>
              ))}
</div>
    </div>

{/* File tree */ }
<div style={ { flex: 1, overflowY: 'auto', padding: '2px 6px 6px' } }>
    { creatingUnder === 'root' && <FolderInput/>}
{
    searchResults ? (
        searchResults.length > 0
            ? searchResults.map(a => (
                <div key= { a.id } onClick = {()=> { onSelectArticle(a.id); setSearch('');
}} style = {{
    display: 'flex', alignItems: 'center', gap: 5, padding: '5px 6px',
        borderRadius: 4, cursor: 'pointer', fontSize: 12, marginBottom: 1,
            background: a.id === activeTabId ? 'rgba(139,111,255,.12)' : 'transparent',
                color: a.id === activeTabId ? '#c4b5fd' : '#5c5880',
                    borderLeft: a.id === activeTabId ? '2px solid #8b6fff' : '2px solid transparent',
                        transition: 'all .1s',
                  }} onMouseEnter = { e=>{ if (a.id !== activeTabId) e.currentTarget.style.background = 'rgba(255,255,255,.03)'; }} onMouseLeave = { e=>{ if (a.id !== activeTabId) e.currentTarget.style.background = 'transparent'; }}>
    <FileText size={ 11 } style = {{ flexShrink: 0, opacity: .45 }}/>{a.title||'Untitled'}
        </div>
                ))
                : <div style={ { padding: 16, textAlign: 'center', color: '#3d3860', fontSize: 12 } }> No results </div>
            ) : <Tree/>}
</div>

{/* Bottom */ }
<div style={ { padding: '7px 10px', borderTop: '1px solid rgba(255,255,255,.05)' } }>
    <button onClick={ () => onOpenTab('tutorial', 'tutorial-view', 'Getting Started') } style = {{
    width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        padding: '6px 10px', background: 'transparent', border: '1px solid rgba(255,255,255,.05)',
            color: '#3d3860', borderRadius: 5, fontSize: 11, cursor: 'pointer', transition: 'all .15s', fontFamily: 'inherit',
            }} onMouseEnter = { e=>{ e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.borderColor = 'rgba(139,111,255,.25)'; }} onMouseLeave = { e=>{ e.currentTarget.style.color = '#3d3860'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.05)'; }}>
    <BookOpen size={ 11 } strokeWidth = { 1.5} /> Getting Started
        </button>
        </div>
        </aside>

{/* ══ MAIN AREA ══════════════════════════════════════════════════ */ }
<div style={ { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' } }>

    {/* Tab bar */ }
    < div style = {{ display: 'flex', alignItems: 'stretch', background: '#0b0b14', borderBottom: '1px solid rgba(255,255,255,.055)', flexShrink: 0, height: 36, overflowX: 'auto' }}>
    {
        tabs.map(tab => {
            const active = tab.id === activeTabId;
            return (
                <div key= { tab.id } className = "tab-item" onClick = {()=> onSelectTab(tab.id)
        } style = {{
            display: 'flex', alignItems: 'center', gap: 7, padding: '0 13px',
            background: active ? '#0f0f1c' : 'transparent',
            borderRight: '1px solid rgba(255,255,255,.05)',
            borderTop: active ? '1px solid #8b6fff' : '1px solid transparent',
            color: active ? '#e2deff' : '#504d6e',
            cursor: 'pointer', fontSize: 12, minWidth: 90, maxWidth: 170, flexShrink: 0, whiteSpace: 'nowrap',
        }} >
        <span style={ { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' } }> { tab.title } </span>
            < button onClick = { e=>{ e.stopPropagation(); onCloseTab(tab.id); }} style = {{
    background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
        padding: 2, borderRadius: 3, display: 'flex', alignItems: 'center',
            opacity: .4, transition: 'opacity .1s', flexShrink: 0,
                  }} onMouseEnter = { e=> e.currentTarget.style.opacity = '1' } onMouseLeave = { e=> e.currentTarget.style.opacity = '.4' } >
    <X size={ 11 }/>
        </button>
        </div>
              );
            })}

<button onClick={ () => onNewArticle() } title = "New article" style = {{
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 13px',
        background: 'transparent', border: 'none', borderRight: '1px solid rgba(255,255,255,.05)',
            color: '#3d3860', cursor: 'pointer', flexShrink: 0, transition: 'all .12s',
            }} onMouseEnter = { e=>{ e.currentTarget.style.color = '#8b6fff'; e.currentTarget.style.background = 'rgba(139,111,255,.06)'; }} onMouseLeave = { e=>{ e.currentTarget.style.color = '#3d3860'; e.currentTarget.style.background = 'transparent'; }}>
    <Plus size={ 13 }/>
        </button>
        </div>

{/* Content area */ }
<div style={ { flex: 1, overflow: 'hidden', position: 'relative' } }>
    { renderContent() }
    </div>
    </div>
    </div>

{/* Context menu */ }
{
    ctx && (
        <div style={
        {
            position: 'fixed', left: ctx.x, top: ctx.y, zIndex: 9999,
                background: '#111124', border: '1px solid rgba(255,255,255,.09)', borderRadius: 8,
                    padding: '4px 0', minWidth: 158, boxShadow: '0 12px 32px rgba(0,0,0,.65)',
                        fontFamily: '"DM Sans",system-ui,sans-serif',
        }
    } onClick = { e=> e.stopPropagation() } >
    {
        ctx.type === 'cat' ? <>
            <CtxItem icon={ FolderPlus } label = "New Subfolder" onClick = {()=> { setCreatingUnder(ctx.id); setExpanded(p => new Set([...p, ctx.id])); setCtx(null); }
}/>
    < CtxItem icon = { Plus } label = "New Article Here" onClick = {()=> { onNewArticle(ctx.id); setCtx(null); }}/>
        < div style = {{ borderTop: '1px solid rgba(255,255,255,.06)', margin: '3px 0' }}/>
            < CtxItem icon = { Trash2 } label = "Delete Folder" danger onClick = {()=> delCat(ctx.id)}/>
                </> : <>
                < CtxItem icon = { Edit3 } label = "Rename" onClick = {()=> { const a = articles.find(a => a.id === ctx.id); if (a) { setRenamingId(a.id); setRenameVal(a.title); } setCtx(null); }}/>
                    < div style = {{ borderTop: '1px solid rgba(255,255,255,.06)', margin: '3px 0' }}/>
                        < CtxItem icon = { Trash2 } label = "Delete Article" danger onClick = {()=> delArt(ctx.id)}/>
                            </>}
</div>
      )}
</>
  );
}

function CtxItem({ icon: Icon, label, onClick, danger }: { icon: any; label: string; onClick: () => void; danger?: boolean }) {
    return (
        <div style= {{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 13px', cursor: 'pointer', color: danger ? '#ef4444' : '#9d96c8', fontSize: 12, transition: 'background .1s' }
}
onClick = { onClick }
onMouseEnter = { e=> e.currentTarget.style.background = danger ? 'rgba(239,68,68,.08)' : 'rgba(255,255,255,.05)' }
onMouseLeave = { e=> e.currentTarget.style.background = 'transparent' } >
    <Icon size={ 12 }/> {label}
        </div>
  );
}