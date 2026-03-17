import { useState } from 'react';
import { Plus, X, ListPlus } from 'lucide-react';

interface FrontmatterEditorProps {
  data: Record<string, string>;
  onChange: (newData: Record<string, string>) => void;
  onBlur: () => void;
}

export function FrontmatterEditor({ data, onChange, onBlur }: FrontmatterEditorProps) {
  const [isExpanded, setIsExpanded] = useState(Object.keys(data).length > 0);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');

  const handleUpdate = (oldKey: string, newKey: string, newValue: string) => {
    const newData = { ...data };
    if (oldKey !== newKey) {
      delete newData[oldKey];
    }
    newData[newKey] = newValue;
    onChange(newData);
  };

  const handleDelete = (key: string) => {
    const newData = { ...data };
    delete newData[key];
    onChange(newData);
    onBlur(); // trigger save
  };

  const handleAdd = () => {
    if (!newKey.trim()) return;
    const newData = { ...data, [newKey.trim()]: newValue };
    onChange(newData);
    setNewKey('');
    setNewValue('');
    onBlur(); // trigger save
  };

  if (!isExpanded) {
    return (
      <button 
        onClick={() => setIsExpanded(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--text-muted)',
          background: 'transparent',
          border: '1px dashed var(--border-color)',
          padding: '6px 12px',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 500,
          marginBottom: '20px',
          transition: 'all 0.15s'
        }}
      >
        <ListPlus size={14} /> Add Properties (Frontmatter)
      </button>
    );
  }

  const entries = Object.entries(data);

  return (
    <div style={{
      marginBottom: '24px',
      padding: '16px',
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ListPlus size={14} /> Properties
        </h3>
        {entries.length === 0 && (
          <button onClick={() => setIsExpanded(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={14} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {entries.map(([k, v], idx) => (
          <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              value={k}
              onChange={(e) => handleUpdate(k, e.target.value, v)}
              onBlur={onBlur}
              placeholder="Property name"
              style={{
                flex: '0 0 150px',
                padding: '6px 10px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-secondary)',
                fontSize: '13px'
              }}
            />
            <input
              value={v}
              onChange={(e) => handleUpdate(k, k, e.target.value)}
              onBlur={onBlur}
              placeholder="Value"
              style={{
                flex: 1,
                padding: '6px 10px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                color: 'var(--text-primary)',
                fontSize: '13px'
              }}
            />
            <button
              onClick={() => handleDelete(k)}
              style={{
                padding: '6px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                opacity: 0.6
              }}
              title="Remove Property"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
          <input
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
            placeholder="New Property..."
            style={{
              flex: '0 0 150px',
              padding: '6px 10px',
              background: 'transparent',
              border: '1px dashed var(--border-color)',
              borderRadius: '4px',
              color: 'var(--text-secondary)',
              fontSize: '13px'
            }}
          />
          <input
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd() }}
            placeholder="Value..."
            style={{
              flex: 1,
              padding: '6px 10px',
              background: 'transparent',
              border: '1px dashed var(--border-color)',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              fontSize: '13px'
            }}
          />
          <button
            onClick={handleAdd}
            disabled={!newKey.trim()}
            style={{
              padding: '4px 8px',
              background: newKey.trim() ? 'var(--accent-color)' : 'var(--bg-tertiary)',
              border: 'none',
              color: newKey.trim() ? '#fff' : 'var(--text-muted)',
              borderRadius: '4px',
              cursor: newKey.trim() ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.15s'
            }}
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}
