import { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import type { SuggestionProps } from '@tiptap/suggestion';
import type { LucideIcon } from 'lucide-react';

export interface CommandItemProps {
  title: string;
  icon: LucideIcon;
  command: ({ editor, range }: { editor: any; range: any }) => void;
}

export const CommandList = forwardRef((props: SuggestionProps<CommandItemProps>, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) {
      props.command(item);
    }
  };

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length);
  };

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length);
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  useEffect(() => {
    setSelectedIndex(0);
  }, [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === 'ArrowUp') {
        upHandler();
        return true;
      }
      if (event.key === 'ArrowDown') {
        downHandler();
        return true;
      }
      if (event.key === 'Enter') {
        enterHandler();
        return true;
      }
      return false;
    },
  }));

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
      padding: '4px',
      minWidth: '220px',
      overflow: 'hidden'
    }}>
      {props.items.length ? (
        props.items.map((item, index) => (
          <button
            key={index}
            onClick={() => selectItem(index)}
            onMouseEnter={() => setSelectedIndex(index)}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: '8px 12px',
              border: 'none',
              background: index === selectedIndex ? 'var(--accent-color)' : 'transparent',
              color: index === selectedIndex ? '#fff' : 'var(--text-primary)',
              borderRadius: '6px',
              cursor: 'pointer',
              textAlign: 'left',
              gap: '12px',
              fontSize: '13px',
              transition: 'background-color 0.1s'
            }}
          >
            {item.icon && <item.icon size={16} style={{ color: index === selectedIndex ? '#fff' : 'var(--text-muted)' }} />}
            {item.title}
          </button>
        ))
      ) : (
        <div style={{ padding: '8px 12px', color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center' }}>
          No suggestions found
        </div>
      )}
    </div>
  );
});

CommandList.displayName = 'CommandList';
