import { useState, useEffect, useRef } from 'react';
import { Plus, Trash, Save, Check, X } from 'lucide-react';
import type { Template } from '../types/electron';

interface TemplateEditorProps {
  onClose: () => void;
}

export function TemplateEditor({ onClose }: TemplateEditorProps) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<Template | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [saveMsg, setSaveMsg] = useState('');
  const nameInputRef = useRef<HTMLInputElement>(null);

  const loadTemplates = async () => {
    if (window.electronAPI) {
      const res = await window.electronAPI.getTemplates();
      setTemplates(res);
      if (res.length > 0 && !activeTemplate) {
        setActiveTemplate(res[0]);
      }
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleNewTemplate = async () => {
    if (!newTemplateName.trim()) return;
    if (window.electronAPI) {
      const newTemp = await window.electronAPI.createTemplate({
        id: crypto.randomUUID(),
        name: newTemplateName.trim(),
        fields: '[]'
      });
      await loadTemplates();
      setActiveTemplate(newTemp);
    }
    setIsCreating(false);
    setNewTemplateName('');
  };

  const handleAddField = () => {
    if (!activeTemplate) return;
    const fields = JSON.parse(activeTemplate.fields);
    fields.push({ name: 'New Field', type: 'text' });
    setActiveTemplate({ ...activeTemplate, fields: JSON.stringify(fields) });
  };

  const handleUpdateField = (index: number, key: string, value: string) => {
    if (!activeTemplate) return;
    const fields = JSON.parse(activeTemplate.fields);
    fields[index][key] = value;
    setActiveTemplate({ ...activeTemplate, fields: JSON.stringify(fields) });
  };

  const handleRemoveField = (index: number) => {
    if (!activeTemplate) return;
    const fields = JSON.parse(activeTemplate.fields);
    fields.splice(index, 1);
    setActiveTemplate({ ...activeTemplate, fields: JSON.stringify(fields) });
  };

  const handleSave = async () => {
    if (activeTemplate && window.electronAPI) {
      await window.electronAPI.updateTemplate(activeTemplate);
      await loadTemplates();
      setSaveMsg('✓ Saved!');
      setTimeout(() => setSaveMsg(''), 2000);
    }
  };

  useEffect(() => {
    if (isCreating && nameInputRef.current) nameInputRef.current.focus();
  }, [isCreating]);

  return (
    <div style={{ padding: '24px', color: 'var(--text-primary)', height: '100%', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2>Manage Templates</h2>
        <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: '6px', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
          Close
        </button>
      </div>

      <div style={{ display: 'flex', gap: '24px' }}>
        {/* Left column: Template List */}
        <div style={{ width: '250px', borderRight: '1px solid var(--border-color)', paddingRight: '16px' }}>
          <button 
            onClick={() => setIsCreating(true)}
            style={{ width: '100%', padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: 'var(--accent-color)', color: 'white', borderRadius: '6px', marginBottom: '12px', fontWeight: 500 }}
          >
            <Plus size={16} /> New Template
          </button>

          {isCreating && (
            <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
              <input
                ref={nameInputRef}
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNewTemplate();
                  if (e.key === 'Escape') { setIsCreating(false); setNewTemplateName(''); }
                }}
                placeholder="Template name..."
                style={{ flex: 1, padding: '8px', background: 'var(--bg-primary)', border: '1px solid var(--accent-color)', color: 'var(--text-primary)', borderRadius: '4px', fontSize: '13px', outline: 'none' }}
              />
              <button onClick={handleNewTemplate} style={{ background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer' }}><Check size={16} /></button>
              <button onClick={() => { setIsCreating(false); setNewTemplateName(''); }} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {templates.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTemplate(t)}
                style={{
                  padding: '10px 12px',
                  textAlign: 'left',
                  background: activeTemplate?.id === t.id ? 'var(--bg-tertiary)' : 'transparent',
                  color: activeTemplate?.id === t.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: activeTemplate?.id === t.id ? 'var(--accent-color)' : 'transparent',
                }}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right column: Editor */}
        <div style={{ flex: 1 }}>
          {activeTemplate ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <input 
                  value={activeTemplate.name}
                  onChange={(e) => setActiveTemplate({ ...activeTemplate, name: e.target.value })}
                  style={{ fontSize: '24px', background: 'transparent', border: 'none', color: 'var(--text-primary)', fontWeight: 600, outline: 'none' }}
                />
                <button 
                  onClick={handleSave}
                  style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}
                >
                  <Save size={16} /> Save
                </button>
                {saveMsg && <span style={{ fontSize: '13px', color: '#22c55e', fontWeight: 500 }}>{saveMsg}</span>}
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>Custom Fields</h3>
                  <button 
                    onClick={handleAddField}
                    style={{ padding: '6px 12px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', borderRadius: '4px', fontSize: '12px' }}
                  >
                    + Add Field
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {JSON.parse(activeTemplate.fields).map((field: any, idx: number) => (
                    <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'var(--bg-primary)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                      <input 
                        value={field.name}
                        onChange={(e) => handleUpdateField(idx, 'name', e.target.value)}
                        placeholder="Field Name"
                        style={{ flex: 1, padding: '8px', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: 'none', borderRadius: '4px' }}
                      />
                      <select 
                        value={field.type}
                        onChange={(e) => handleUpdateField(idx, 'type', e.target.value)}
                        style={{ padding: '8px', background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: 'none', borderRadius: '4px' }}
                      >
                        <option value="text">Short Text</option>
                        <option value="longtext">Long Text</option>
                        <option value="number">Number</option>
                      </select>
                      <button 
                        onClick={() => handleRemoveField(idx)}
                        style={{ padding: '8px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                  {JSON.parse(activeTemplate.fields).length === 0 && (
                    <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                      No fields defined. Add one to get started.
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              Select or create a template to edit
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
