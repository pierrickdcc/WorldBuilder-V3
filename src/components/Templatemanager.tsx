import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Save, Check, X, ChevronRight, GripVertical } from 'lucide-react';

interface FieldDef { name: string; type: 'text' | 'longtext' | 'number'; }

interface Template { id: string; name: string; fields: string; }

const PRESETS: Array<{ name: string; emoji: string; color: string; fields: FieldDef[] }> = [
    {
        name: 'Character', emoji: '🧙', color: '#8b6fff',
        fields: [
            { name: 'Race / Species', type: 'text' },
            { name: 'Class / Role', type: 'text' },
            { name: 'Age', type: 'number' },
            { name: 'Alignment', type: 'text' },
            { name: 'Faction / Allegiance', type: 'text' },
            { name: 'Personality Traits', type: 'longtext' },
            { name: 'Backstory', type: 'longtext' },
            { name: 'Goals & Motivations', type: 'longtext' },
            { name: 'Secrets', type: 'longtext' },
        ],
    },
    {
        name: 'Location', emoji: '🏰', color: '#34d399',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Region / Continent', type: 'text' },
            { name: 'Population', type: 'number' },
            { name: 'Climate', type: 'text' },
            { name: 'Ruling Power', type: 'text' },
            { name: 'Notable Landmarks', type: 'longtext' },
            { name: 'History', type: 'longtext' },
            { name: 'Dangers & Threats', type: 'longtext' },
        ],
    },
    {
        name: 'Creature', emoji: '🐉', color: '#f97316',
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
        name: 'Historical Event', emoji: '📜', color: '#38bdf8',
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
        name: 'Organisation', emoji: '⚔️', color: '#e879f9',
        fields: [
            { name: 'Type', type: 'text' },
            { name: 'Headquarters', type: 'text' },
            { name: 'Founded', type: 'text' },
            { name: 'Leader', type: 'text' },
            { name: 'Estimated Members', type: 'number' },
            { name: 'Goals', type: 'longtext' },
            { name: 'Methods', type: 'longtext' },
            { name: 'Allies & Enemies', type: 'longtext' },
        ],
    },
    {
        name: 'Flora & Plant', emoji: '🌿', color: '#4ade80',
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
        name: 'Magic Spell', emoji: '✨', color: '#fbbf24',
        fields: [
            { name: 'School of Magic', type: 'text' },
            { name: 'Level / Tier', type: 'text' },
            { name: 'Casting Time', type: 'text' },
            { name: 'Range', type: 'text' },
            { name: 'Duration', type: 'text' },
            { name: 'Components', type: 'text' },
            { name: 'Effect & Description', type: 'longtext' },
            { name: 'Higher Level Scaling', type: 'longtext' },
        ],
    },
    {
        name: 'Artefact / Item', emoji: '💎', color: '#f43f5e',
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

export function TemplateManager() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [active, setActive] = useState<Template | null>(null);
    const [saved, setSaved] = useState(false);
    const [creating, setCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const nameRef = useRef<HTMLInputElement>(null);

    const load = async () => {
        if (!window.electronAPI) return;
        const list = await window.electronAPI.getTemplates();
        setTemplates(list);
    };
    useEffect(() => { load(); }, []);
    useEffect(() => { if (creating && nameRef.current) nameRef.current.focus(); }, [creating]);

    const getFields = (t: Template): FieldDef[] => { try { return JSON.parse(t.fields) || []; } catch { return []; } };

    const installPreset = async (p: typeof PRESETS[0]) => {
        if (!window.electronAPI) return;
        const t = await window.electronAPI.createTemplate({ id: crypto.randomUUID(), name: p.name, fields: JSON.stringify(p.fields) });
        await load();
        setActive(t);
    };

    const handleCreate = async (name?: string) => {
        const n = (name || newName).trim();
        if (!n || !window.electronAPI) return;
        const t = await window.electronAPI.createTemplate({ id: crypto.randomUUID(), name: n, fields: '[]' });
        await load();
        setActive(t);
        setCreating(false); setNewName('');
    };

    const handleSave = async () => {
        if (!active || !window.electronAPI) return;
        await window.electronAPI.updateTemplate(active);
        await load();
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this template?') || !window.electronAPI) return;
        await window.electronAPI.deleteTemplate(id);
        if (active?.id === id) setActive(null);
        await load();
    };

    const updateField = (idx: number, key: keyof FieldDef, val: string) => {
        if (!active) return;
        const fields = getFields(active);
        (fields[idx] as any)[key] = val;
        setActive({ ...active, fields: JSON.stringify(fields) });
    };

    const addField = () => {
        if (!active) return;
        const fields = getFields(active);
        fields.push({ name: 'New Field', type: 'text' });
        setActive({ ...active, fields: JSON.stringify(fields) });
    };

    const removeField = (idx: number) => {
        if (!active) return;
        const fields = getFields(active);
        fields.splice(idx, 1);
        setActive({ ...active, fields: JSON.stringify(fields) });
    };

    const fields = active ? getFields(active) : [];
    const uninstalled = PRESETS.filter(p => !templates.find(t => t.name === p.name));

    return (
        <div style={{ display: 'flex', height: '100%', overflow: 'hidden', background: '#0b0b14', color: '#e2deff', fontFamily: '"DM Sans",system-ui,sans-serif' }
        }>
            <style>{`
        .tpl-item{transition:background .15s,border-color .15s;border:1px solid transparent;border-radius:8px;}
        .tpl-item:hover{background:rgba(255,255,255,.04);}
        .tpl-item.tpl-active{background:rgba(139,111,255,.08);border-color:rgba(139,111,255,.2);}
        .tpl-del{opacity:0!important;transition:opacity .15s;}
        .tpl-item:hover .tpl-del{opacity:1!important;}
        .field-row{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.055);margin-bottom:6px;transition:border-color .15s;}
        .field-row:hover{border-color:rgba(139,111,255,.18);}
        .field-inp{padding:6px 10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);color:#e2deff;border-radius:5px;font-size:13px;outline:none;font-family:inherit;transition:border-color .15s;}
        .field-inp:focus{border-color:rgba(139,111,255,.4);}
        .field-sel{padding:6px 10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);color:#9d96c8;border-radius:5px;font-size:12px;outline:none;cursor:pointer;font-family:inherit;}
        .preset-btn{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:8px;cursor:pointer;background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.05);transition:all .15s;width:100%;text-align:left;}
      `}</style>

            {/* ─── LEFT PANEL ─── */}
            <div style={{ width: 270, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(255,255,255,.06)', background: '#080810', overflow: 'hidden' }}>
                <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid rgba(255,255,255,.06)' }}>
                    <h2 style={{ fontSize: 16, fontWeight: 600, color: '#c4b5fd', margin: '0 0 4px' }}> Templates </h2>
                    < p style={{ fontSize: 11, color: '#504d6e', lineHeight: 1.5, margin: 0 }}> Define reusable structures for articles.</p>
                </div>

                < div style={{ flex: 1, overflowY: 'auto', padding: '10px 12px' }}>

                    {/* Your templates */}
                    {
                        templates.length > 0 && (
                            <>
                                <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: '#3d3860', margin: '2px 0 6px 2px', fontWeight: 600 }}> Your Templates </div>
                                {
                                    templates.map(t => {
                                        const preset = PRESETS.find(p => p.name === t.name);
                                        return (
                                            <div key={t.id} className={`tpl-item${active?.id === t.id ? ' tpl-active' : ''}`
                                            }
                                                style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 10px', cursor: 'pointer', marginBottom: 2 }}
                                                onClick={() => setActive(t)
                                                }
                                            >
                                                <span style={{ fontSize: 16, lineHeight: 1, flexShrink: 0 }}> {preset?.emoji || '📄'}</span>
                                                < div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: 12, fontWeight: 500, color: active?.id === t.id ? '#e2deff' : '#8078b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}> {t.name} </div>
                                                    < div style={{ fontSize: 11, color: '#3d3860' }}> {getFields(t).length} field{getFields(t).length !== 1 ? 's' : ''} </div>
                                                </div>
                                                < button className="tpl-del" onClick={e => { e.stopPropagation(); handleDelete(t.id); }} style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 3, borderRadius: 4, display: 'flex', alignItems: 'center' }} onMouseEnter={e => e.currentTarget.style.color = '#ef4444'} onMouseLeave={e => e.currentTarget.style.color = '#504d6e'} >
                                                    <Trash2 size={11} />
                                                </button>
                                            </div>
                                        );
                                    })}
                                <div style={{ borderTop: '1px solid rgba(255,255,255,.055)', margin: '10px 0 10px' }} />
                            </>
                        )}

                    {/* Starter presets */}
                    {
                        uninstalled.length > 0 && (
                            <>
                                <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: '#3d3860', margin: '2px 0 6px 2px', fontWeight: 600 }}>
                                    {templates.length === 0 ? 'Starter Templates' : 'Add More'}
                                </div>
                                < div style={{ display: 'flex', flexDirection: 'column', gap: 3 }
                                }>
                                    {
                                        uninstalled.map(p => (
                                            <button key={p.name} className="preset-btn"
                                                onClick={() => installPreset(p)}
                                                onMouseEnter={e => { e.currentTarget.style.background = `${p.color}10`; e.currentTarget.style.borderColor = `${p.color}28`; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.05)'; }}
                                            >
                                                <span style={{ fontSize: 15, lineHeight: 1 }}> {p.emoji} </span>
                                                < div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: 12, fontWeight: 500, color: '#7068a0' }}> {p.name} </div>
                                                    < div style={{ fontSize: 10, color: '#3d3860' }}> {p.fields.length} fields </div>
                                                </div>
                                                < ChevronRight size={10} color="#3d3860" />
                                            </button>
                                        ))}
                                </div>
                            </>
                        )}
                </div>

                {/* Create new */}
                <div style={{ padding: '10px 12px', borderTop: '1px solid rgba(255,255,255,.06)' }}>
                    {
                        creating ? (
                            <div style={{ display: 'flex', gap: 5, alignItems: 'center' }} >
                                <input ref={nameRef} value={newName} onChange={e => setNewName(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') { setCreating(false); setNewName(''); } }}
                                    placeholder="Template name…"
                                    style={{ flex: 1, padding: '7px 10px', background: 'rgba(139,111,255,.1)', border: '1px solid rgba(139,111,255,.4)', color: '#e2deff', borderRadius: 5, fontSize: 12, outline: 'none', fontFamily: 'inherit' }}
                                />
                                < button onClick={() => handleCreate()} style={{ background: 'none', border: 'none', color: '#8b6fff', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }}> <Check size={14} /></button >
                                <button onClick={() => { setCreating(false); setNewName(''); }} style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }}> <X size={14} /></button >
                            </div>
                        ) : (
                            <button onClick={() => setCreating(true)} style={{
                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                                padding: '8px 12px', background: 'rgba(139,111,255,.09)', border: '1px solid rgba(139,111,255,.22)',
                                borderRadius: 6, color: '#a78bfa', fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'background .15s', fontFamily: 'inherit',
                            }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,111,255,.16)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,111,255,.09)'} >
                                <Plus size={13} /> New Template
                            </button>
                        )}
                </div>
            </div>

            {/* ─── RIGHT PANEL (editor) ─── */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {
                    active ? (
                        <>
                            {/* Header */}
                            < div style={{ padding: '18px 28px 14px', borderBottom: '1px solid rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
                                <div style={{ flex: 1 }}>
                                    <input
                                        value={active.name}
                                        onChange={e => setActive({ ...active, name: e.target.value })}
                                        style={{ fontSize: 20, fontWeight: 600, background: 'transparent', border: 'none', color: '#f0ecff', outline: 'none', width: '100%', fontFamily: '"DM Sans",system-ui,sans-serif' }}
                                    />
                                    < div style={{ fontSize: 12, color: '#504d6e', marginTop: 2 }}> {fields.length} field{fields.length !== 1 ? 's' : ''} · click any field to edit it </div>
                                </div>
                                < div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    {saved && <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#10b981' }}> <Check size={13} /> Saved</span >}
                                    <button onClick={handleSave} style={{
                                        display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px',
                                        background: '#6d28d9', border: 'none', borderRadius: 6,
                                        color: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'background .15s', fontFamily: 'inherit',
                                    }} onMouseEnter={e => e.currentTarget.style.background = '#7c3aed'} onMouseLeave={e => e.currentTarget.style.background = '#6d28d9'} >
                                        <Save size={13} /> Save Template
                                    </button>
                                </div>
                            </div>

                            {/* Fields */}
                            <div style={{ flex: 1, overflowY: 'auto', padding: '22px 28px' }}>
                                <div style={{ maxWidth: 680 }}>
                                    {
                                        fields.length === 0 && (
                                            <div style={{ padding: '28px', textAlign: 'center', border: '1px dashed rgba(255,255,255,.07)', borderRadius: 10, color: '#3d3860', marginBottom: 12 }}>
                                                No fields yet.Click "Add Field" to start building this template.
                                            </div>
                                        )}
                                    {
                                        fields.map((f, i) => (
                                            <div key={i} className="field-row" >
                                                <GripVertical size={14} color="#3d3860" style={{ flexShrink: 0, cursor: 'grab' }} />
                                                < div style={{ width: 22, height: 22, borderRadius: 4, background: 'rgba(139,111,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#8b6fff', fontSize: 11, fontWeight: 700 }}> {i + 1}</div>
                                                < input
                                                    value={f.name}
                                                    onChange={e => updateField(i, 'name', e.target.value)}
                                                    placeholder="Field name"
                                                    className="field-inp"
                                                    style={{ flex: 1 }}
                                                />
                                                < select value={f.type} onChange={e => updateField(i, 'type', e.target.value as any)} className="field-sel" >
                                                    <option value="text" > Short text </option>
                                                    < option value="longtext" > Long text </option>
                                                    < option value="number" > Number </option>
                                                </select>
                                                < button onClick={() => removeField(i)} style={{ background: 'none', border: 'none', color: '#504d6e', cursor: 'pointer', padding: 4, borderRadius: 4, display: 'flex', alignItems: 'center', transition: 'color .1s,background .1s', flexShrink: 0 }} onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,.08)'; }} onMouseLeave={e => { e.currentTarget.style.color = '#504d6e'; e.currentTarget.style.background = 'transparent'; }}>
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        ))}

                                    <button onClick={addField} style={{
                                        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                                        padding: '11px', borderRadius: 8, background: 'transparent',
                                        border: '1px dashed rgba(255,255,255,.07)', color: '#504d6e', fontSize: 12,
                                        cursor: 'pointer', transition: 'all .15s', fontFamily: 'inherit',
                                    }} onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(139,111,255,.3)'; e.currentTarget.style.color = '#8b6fff'; e.currentTarget.style.background = 'rgba(139,111,255,.05)'; }} onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,.07)'; e.currentTarget.style.color = '#504d6e'; e.currentTarget.style.background = 'transparent'; }}>
                                        <Plus size={13} /> Add Field
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#3d3860', gap: 12, padding: 40, textAlign: 'center' }}>
                            <div style={{ fontSize: 42 }}>📄</div>
                            < div style={{ fontSize: 15, fontWeight: 500, color: '#4a4570' }}> Select a template to edit </div>
                            < div style={{ fontSize: 12, color: '#3d3860', lineHeight: 1.7 }}>
                                Pick a starter template from the left panel to quickly < br /> scaffold your first ones, or create a blank one.
                            </div>
                        </div>
                    )}
            </div>
        </div>
    );
}