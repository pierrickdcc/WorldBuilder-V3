import { useState, useEffect, useRef } from 'react';
import {
    Plus, Trash2, Save, Check, X, GripVertical, ChevronRight,
    User, MapPin, Swords, ScrollText, Building2, Leaf, Wand2, Gem,
} from 'lucide-react';

interface FieldDef { name: string; type: 'text' | 'longtext' | 'number'; }
interface Template { id: string; name: string; fields: string; }

const PRESETS: Array<{ name: string; Icon: React.FC<any>; color: string; fields: FieldDef[] }> = [
    {
        name: 'Character', Icon: User, color: '#8b6fff',
        fields: [
            { name: 'Race / Species', type: 'text' },
            { name: 'Class / Role', type: 'text' },
            { name: 'Age', type: 'number' },
            { name: 'Alignment', type: 'text' },
            { name: 'Faction', type: 'text' },
            { name: 'Personality Traits', type: 'longtext' },
            { name: 'Backstory', type: 'longtext' },
            { name: 'Goals & Motivations', type: 'longtext' },
            { name: 'Secrets', type: 'longtext' },
        ],
    },
    {
        name: 'Location', Icon: MapPin, color: '#34d399',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Region', type: 'text' },
            { name: 'Population', type: 'number' },
            { name: 'Climate', type: 'text' },
            { name: 'Ruling Power', type: 'text' },
            { name: 'Notable Landmarks', type: 'longtext' },
            { name: 'History', type: 'longtext' },
            { name: 'Dangers & Threats', type: 'longtext' },
        ],
    },
    {
        name: 'Creature', Icon: Swords, color: '#f97316',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Size', type: 'text' },
            { name: 'Habitat', type: 'text' },
            { name: 'CR / Challenge', type: 'text' },
            { name: 'HP', type: 'number' },
            { name: 'AC', type: 'number' },
            { name: 'Special Abilities', type: 'longtext' },
            { name: 'Lore & Behaviour', type: 'longtext' },
            { name: 'Drops / Rewards', type: 'longtext' },
        ],
    },
    {
        name: 'Historical Event', Icon: ScrollText, color: '#60a5fa',
        fields: [
            { name: 'Date / Year', type: 'text' },
            { name: 'Era', type: 'text' },
            { name: 'Location', type: 'text' },
            { name: 'Factions Involved', type: 'text' },
            { name: 'Cause', type: 'longtext' },
            { name: 'Consequences', type: 'longtext' },
            { name: 'Key Figures', type: 'longtext' },
        ],
    },
    {
        name: 'Organisation', Icon: Building2, color: '#e879f9',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Headquarters', type: 'text' },
            { name: 'Founded', type: 'text' },
            { name: 'Leader', type: 'text' },
            { name: 'Members', type: 'number' },
            { name: 'Goals', type: 'longtext' },
            { name: 'Methods', type: 'longtext' },
            { name: 'Allies & Enemies', type: 'longtext' },
        ],
    },
    {
        name: 'Flora & Plant', Icon: Leaf, color: '#4ade80',
        fields: [
            { name: 'Common Name', type: 'text' },
            { name: 'Region', type: 'text' },
            { name: 'Rarity', type: 'text' },
            { name: 'Magical Properties', type: 'longtext' },
            { name: 'Medicinal Uses', type: 'longtext' },
            { name: 'Dangerous Effects', type: 'longtext' },
            { name: 'Cultivation Notes', type: 'longtext' },
        ],
    },
    {
        name: 'Magic Spell', Icon: Wand2, color: '#fbbf24',
        fields: [
            { name: 'School of Magic', type: 'text' },
            { name: 'Level / Tier', type: 'text' },
            { name: 'Casting Time', type: 'text' },
            { name: 'Range', type: 'text' },
            { name: 'Duration', type: 'text' },
            { name: 'Effect', type: 'longtext' },
            { name: 'Higher Level Scaling', type: 'longtext' },
        ],
    },
    {
        name: 'Artefact', Icon: Gem, color: '#f43f5e',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Rarity', type: 'text' },
            { name: 'Origin', type: 'text' },
            { name: 'Current Owner', type: 'text' },
            { name: 'Properties & Powers', type: 'longtext' },
            { name: 'History', type: 'longtext' },
            { name: 'Curse / Drawback', type: 'longtext' },
        ],
    },
];

function getFields(t: Template): FieldDef[] {
    try { return JSON.parse(t.fields) || []; } catch { return []; }
}

function getPreset(name: string) {
    return PRESETS.find(p => p.name === name);
}

export function TemplateManager() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [draft, setDraft] = useState<Template | null>(null);
    const [saved, setSaved] = useState(false);
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const nameRef = useRef<HTMLInputElement>(null);

    const load = async () => {
        if (!window.electronAPI) return;
        const list = await window.electronAPI.getTemplates();
        setTemplates(list);
        return list as Template[];
    };

    useEffect(() => { load(); }, []);
    useEffect(() => { if (creating) nameRef.current?.focus(); }, [creating]);

    // When activeId changes, sync draft from templates list
    useEffect(() => {
        if (!activeId) { setDraft(null); return; }
        const t = templates.find(t => t.id === activeId);
        if (t) setDraft({ ...t });
    }, [activeId, templates]);

    const selectTemplate = (t: Template) => {
        setActiveId(t.id);
        setDraft({ ...t });
    };

    const installPreset = async (p: typeof PRESETS[0]) => {
        if (!window.electronAPI) return;
        const id = crypto.randomUUID();
        await window.electronAPI.createTemplate({ id, name: p.name, fields: JSON.stringify(p.fields) });
        const list = await load();
        const created = list?.find((t: Template) => t.id === id);
        if (created) selectTemplate(created);
    };

    const handleCreate = async () => {
        const n = newName.trim();
        if (!n || !window.electronAPI) return;
        const id = crypto.randomUUID();
        await window.electronAPI.createTemplate({ id, name: n, fields: '[]' });
        const list = await load();
        const created = list?.find((t: Template) => t.id === id);
        if (created) selectTemplate(created);
        setCreating(false); setNewName('');
    };

    const handleSave = async () => {
        if (!draft || !window.electronAPI) return;
        await window.electronAPI.updateTemplate(draft);
        await load();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this template?') || !window.electronAPI) return;
        await window.electronAPI.deleteTemplate(id);
        if (activeId === id) { setActiveId(null); setDraft(null); }
        await load();
    };

    const updateField = (idx: number, key: keyof FieldDef, val: string) => {
        if (!draft) return;
        const fields = getFields(draft);
        (fields[idx] as any)[key] = val;
        setDraft({ ...draft, fields: JSON.stringify(fields) });
    };

    const addField = () => {
        if (!draft) return;
        const fields = getFields(draft);
        fields.push({ name: 'New Field', type: 'text' });
        setDraft({ ...draft, fields: JSON.stringify(fields) });
    };

    const removeField = (idx: number) => {
        if (!draft) return;
        const fields = getFields(draft);
        fields.splice(idx, 1);
        setDraft({ ...draft, fields: JSON.stringify(fields) });
    };

    const installed = templates;
    const uninstalled = PRESETS.filter(p => !templates.find(t => t.name === p.name));
    const fields = draft ? getFields(draft) : [];

    return (
        <div style= {{ display: 'flex', height: '100%', overflow: 'hidden', background: '#09090f', color: '#e2deff', fontFamily: 'system-ui,sans-serif', fontSize: 13 }
}>
    <style>{`
        .tpl-row { display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:6px;cursor:pointer;border:1px solid transparent;transition:all .15s;margin-bottom:2px; }
        .tpl-row:hover { background:rgba(255,255,255,.04); }
        .tpl-row.sel { background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.08); }
        .del-btn { opacity:0;background:none;border:none;color:#504d6e;cursor:pointer;padding:3px;border-radius:3px;display:flex;align-items:center;transition:all .12s;flex-shrink:0; }
        .tpl-row:hover .del-btn { opacity:1; }
        .del-btn:hover { color:#ef4444 !important; }
        .preset-row { display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;cursor:pointer;border:1px solid transparent;transition:all .15s;margin-bottom:2px; }
        .preset-row:hover { background:rgba(255,255,255,.03);border-color:rgba(255,255,255,.06); }
        .field-wrap { display:flex;align-items:center;gap:8px;padding:9px 11px;border-radius:6px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.055);margin-bottom:5px;transition:border-color .15s; }
        .field-wrap:hover { border-color:rgba(139,111,255,.22); }
        .f-inp { flex:1;padding:5px 9px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);color:#e2deff;border-radius:4px;font-size:12px;outline:none;font-family:inherit;transition:border-color .15s; }
        .f-inp:focus { border-color:rgba(139,111,255,.5); }
        .f-sel { padding:5px 8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);color:#8878c8;border-radius:4px;font-size:11px;outline:none;cursor:pointer;font-family:inherit; }
        .del-field { background:none;border:none;color:#504d6e;cursor:pointer;padding:3px;border-radius:3px;display:flex;align-items:center;transition:all .12s;flex-shrink:0; }
        .del-field:hover { color:#ef4444;background:rgba(239,68,68,.08); }
        .add-field { width:100%;display:flex;align-items:center;justify-content:center;gap:7px;padding:10px;border-radius:6px;background:transparent;border:1px dashed rgba(255,255,255,.07);color:#504d6e;font-size:12px;cursor:pointer;transition:all .15s;font-family:inherit; }
        .add-field:hover { border-color:rgba(139,111,255,.32);color:#8b6fff;background:rgba(139,111,255,.05); }
        .save-btn { display:flex;align-items:center;gap:7px;padding:7px 16px;background:#5b21b6;border:none;border-radius:5px;color:#fff;font-size:12px;font-weight:500;cursor:pointer;transition:background .15s;font-family:inherit;flex-shrink:0; }
        .save-btn:hover { background:#6d28d9; }
        .new-tpl-btn { width:100%;display:flex;align-items:center;justify-content:center;gap:7px;padding:8px 12px;background:rgba(139,111,255,.08);border:1px solid rgba(139,111,255,.2);border-radius:5px;color:#a78bfa;font-size:12px;font-weight:500;cursor:pointer;transition:background .15s;font-family:inherit; }
        .new-tpl-btn:hover { background:rgba(139,111,255,.15); }
      `}</style>

{/* LEFT */ }
<div style={ { width: 254, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255,255,255,.07)', background: '#07070d', overflow: 'hidden' } }>
    <div style={ { padding: '16px 14px 11px', borderBottom: '1px solid rgba(255,255,255,.07)' } }>
        <div style={ { fontSize: 14, fontWeight: 600, color: '#c4b5fd', marginBottom: 3 } }> Templates </div>
            < div style = {{ fontSize: 11, color: '#504d6e', lineHeight: 1.5 }}> Reusable field structures for articles.</div>
                </div>

                < div style = {{ flex: 1, overflowY: 'auto', padding: '10px 10px 6px' }}>

                    {/* Installed */ }
{
    installed.length > 0 && (
        <>
        <div style={ { fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: '#3d3860', margin: '2px 2px 6px', fontWeight: 600 } }> Your Templates </div>
    {
        installed.map(t => {
            const preset = getPreset(t.name);
            const Icon = preset?.Icon;
            const color = preset?.color || '#8b6fff';
            const isSel = activeId === t.id;
            return (
                <div key= { t.id } className = {`tpl-row${isSel ? ' sel' : ''}`
        } onClick = {() => selectTemplate(t)}>
            <div style={ { width: 28, height: 28, borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isSel ? `${color}16` : 'rgba(255,255,255,.04)', border: `1px solid ${isSel ? color + '30' : 'rgba(255,255,255,.06)'}`, transition: 'all .15s' } }>
                {
                    Icon
                        ?<Icon size = { 13 } color = { isSel? color: 'rgba(150,140,200,.35)' } strokeWidth = { 1.5 }/>
                        : <div style={ { width: 7, height: 7, borderRadius: '50%', background: isSel ? color : 'rgba(150,140,200,.25)' } }/>
}
</div>
    < div style = {{ flex: 1, minWidth: 0 }}>
        <div style={ { fontSize: 12, fontWeight: isSel ? 500 : 400, color: isSel ? '#e2deff' : '#6e68a0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color .15s' } }> { t.name } </div>
            < div style = {{ fontSize: 10, color: '#3d3860', marginTop: 1 }}> { getFields(t).length } fields </div>
                </div>
                < button className = "del-btn" onClick = { e=>{ e.stopPropagation(); handleDelete(t.id); }}>
                    <Trash2 size={ 11 }/>
                        </button>
                        </div>
                );
              })}
{ uninstalled.length > 0 && <div style={ { borderTop: '1px solid rgba(255,255,255,.055)', margin: '10px 0 8px' } }/> }
</>
          )}

{/* Presets */ }
{
    uninstalled.length > 0 && (
        <>
        <div style={ { fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: '#3d3860', margin: '2px 2px 6px', fontWeight: 600 } }>
            { installed.length === 0 ? 'Starter Templates' : 'Add More' }
            </div>
    {
        uninstalled.map(p => {
            const Icon = p.Icon;
            return (
                <div key= { p.name } className = "preset-row" onClick = {() => installPreset(p)
        }>
        <div style={{ width: 26, height: 26, borderRadius: 5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${p.color}10`, border: `1px solid ${p.color}20` }}>
            <Icon size={ 12 } color = { p.color } strokeWidth = { 1.5} />
                </div>
                < div style = {{ flex: 1, minWidth: 0 }
}>
    <div style={ { fontSize: 12, color: '#6e68a0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }> { p.name } </div>
        < div style = {{ fontSize: 10, color: '#3d3860' }}> { p.fields.length } fields </div>
            </div>
            < ChevronRight size = { 11} color = "#3d3860" />
                </div>
                );
              })}
</>
          )}
</div>

{/* New template */ }
<div style={ { padding: '10px', borderTop: '1px solid rgba(255,255,255,.07)' } }>
{
    creating?(
            <div style = {{ display:'flex', gap:5, alignItems:'center' }} >
    <input ref={ nameRef } value = { newName } onChange = { e=> setNewName(e.target.value) }
onKeyDown = { e=>{ if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') { setCreating(false); setNewName(''); } }}
placeholder = "Template name…"
style = {{ flex: 1, padding: '6px 9px', background: 'rgba(139,111,255,.1)', border: '1px solid rgba(139,111,255,.4)', color: '#e2deff', borderRadius: 4, fontSize: 12, outline: 'none', fontFamily: 'inherit' }}
              />
    < button onClick = { handleCreate } style = {{ background: 'none', border: 'none', color: '#8b6fff', cursor: 'pointer', padding: 3, display: 'flex', alignItems: 'center' }}> <Check size={ 13 } /></button >
        <button onClick={ () => { setCreating(false); setNewName(''); } } style = {{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 3, display: 'flex', alignItems: 'center' }}> <X size={ 13 } /></button >
            </div>
          ) : (
    <button className= "new-tpl-btn" onClick = {()=> setCreating(true)}>
        <Plus size={ 12 }/> New Template
            </button>
          )}
</div>
    </div>

{/* RIGHT */ }
<div style={ { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' } }>
{
    draft?(
          <>
    {/* Header */ }
    < div style = {{ padding: '15px 24px 12px', borderBottom: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, background: '#09090f' }}>
        {(() => {
            const p = getPreset(draft.name);
            if (!p) return null;
            const Icon = p.Icon;
            return (
                <div style= {{ width: 34, height: 34, borderRadius: 7, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${p.color}15`, border: `1px solid ${p.color}28` }
        }>
        <Icon size={ 15} color = { p.color } strokeWidth = { 1.5} />
        </div>
        );
              }) ()}
<div style={ { flex: 1, minWidth: 0 } }>
    <input
                  value={ draft.name }
onChange = { e=> setDraft({ ...draft, name: e.target.value })}
style = {{ fontSize: 17, fontWeight: 600, background: 'transparent', border: 'none', color: '#f0ecff', outline: 'none', width: '100%', fontFamily: 'inherit', letterSpacing: '-.01em' }}
                />
    < div style = {{ fontSize: 11, color: '#504d6e', marginTop: 1 }}> { fields.length } field{ fields.length !== 1 ? 's' : '' } </div>
        </div>
        < div style = {{ display: 'flex', alignItems: 'center', gap: 9 }}>
            { saved && <span style={ { display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#10b981' } }> <Check size={ 11 } /> Saved</span >}
<button className="save-btn" onClick = { handleSave } > <Save size={ 12 } /> Save</button >
    </div>
    </div>

{/* Fields */ }
<div style={ { flex: 1, overflowY: 'auto', padding: '18px 24px' } }>
    <div style={ { maxWidth: 640 } }>
    {
        fields.length === 0 && (
            <div style={ { padding: 24, textAlign: 'center', border: '1px dashed rgba(255,255,255,.07)', borderRadius: 6, color: '#3d3860', marginBottom: 10, fontSize: 12, lineHeight: 1.6 } }>
                No fields yet.< br /> Click "Add Field" below to start building.
                  </div>
                )}
{
    fields.map((f, i) => (
        <div key= { i } className = "field-wrap" >
        <GripVertical size={ 12} color = "#3d3860" style = {{ flexShrink: 0, cursor: 'grab' }}/>
            < div style = {{ width: 18, height: 18, borderRadius: 3, background: 'rgba(139,111,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#6d5fb8', fontSize: 10, fontWeight: 700 }}> { i+ 1}</div>
                < input value = { f.name } onChange = { e=> updateField(i,'name', e.target.value) } placeholder = "Field name" className = "f-inp" />
                    <select value={ f.type } onChange = { e=> updateField(i,'type', e.target.value as any) } className = "f-sel" >
                        <option value="text" > Short text </option>
                            < option value = "longtext" > Long text </option>
                                < option value = "number" > Number </option>
                                    </select>
                                    < button className = "del-field" onClick = {()=> removeField(i)}> <Trash2 size={ 12 } /></button >
                                        </div>
                ))}
<button className="add-field" onClick = { addField } > <Plus size={ 12 } /> Add Field</button >
    </div>
    </div>
    </>
        ) : (
    <div style= {{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', color: '#3d3860' }}>
        <div style={ { width: 42, height: 42, borderRadius: 9, background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' } }>
            <ScrollText size={ 18 } strokeWidth = { 1} />
                </div>
                < div style = {{ fontSize: 13, fontWeight: 500, color: '#4a4570' }}> Select a template to edit </div>
                    < div style = {{ fontSize: 11, color: '#3d3860', lineHeight: 1.7 }}>
                        Click any template on the left < br /> to open and edit its fields.
            </div>
                            </div>
        )}
</div>
    </div>
  );
}