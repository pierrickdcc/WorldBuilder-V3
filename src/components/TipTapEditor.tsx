import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, Strikethrough, Heading1, Heading2, List, ListOrdered, Quote, Link as LinkIcon, EyeOff } from 'lucide-react';
import { SlashCommand } from './slashCommand/SlashCommand';
import { suggestion } from './slashCommand/suggestion';
import { SecretBlock } from './extensions/SecretBlock';
import { StatBlock } from './extensions/StatBlock';
import 'tippy.js/dist/tippy.css';

interface TipTapEditorProps {
  content: string;
  onChange: (html: string, text: string) => void;
  onSuggestionMatch?: (context: string) => void;
  editorRef?: any;
}

const MenuBar = ({ editor }: { editor: any }) => {
  if (!editor) {
    return null;
  }

  const btnStyle = (active: boolean) => ({
    background: active ? 'var(--bg-tertiary)' : 'transparent',
    color: active ? 'var(--accent-color)' : 'var(--text-secondary)',
    border: 'none',
    borderRadius: '4px',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  });

  return (
    <div style={{
      display: 'flex',
      gap: '4px',
      padding: '8px',
      borderBottom: '1px solid var(--border-color)',
      backgroundColor: 'var(--bg-secondary)',
      borderTopLeftRadius: '8px',
      borderTopRightRadius: '8px',
      position: 'sticky',
      top: 0,
      zIndex: 5
    }}>
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        style={btnStyle(editor.isActive('bold'))}
        title="Bold"
      >
        <Bold size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        style={btnStyle(editor.isActive('italic'))}
        title="Italic"
      >
        <Italic size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        style={btnStyle(editor.isActive('strike'))}
        title="Strikethrough"
      >
        <Strikethrough size={16} />
      </button>
      <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        style={btnStyle(editor.isActive('heading', { level: 1 }))}
        title="Heading 1"
      >
        <Heading1 size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        style={btnStyle(editor.isActive('heading', { level: 2 }))}
        title="Heading 2"
      >
        <Heading2 size={16} />
      </button>
      <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />
      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        style={btnStyle(editor.isActive('bulletList'))}
        title="Bullet List"
      >
        <List size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        style={btnStyle(editor.isActive('orderedList'))}
        title="Ordered List"
      >
        <ListOrdered size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        style={btnStyle(editor.isActive('blockquote'))}
        title="Quote"
      >
        <Quote size={16} />
      </button>
      <button
        onClick={() => editor.chain().focus().toggleSecretBlock().run()}
        style={btnStyle(editor.isActive('secretBlock'))}
        title="Secret Block (GM Only)"
      >
        <EyeOff size={16} />
      </button>
      <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />
      <button
        onClick={() => {
          const previousUrl = editor.getAttributes('link').href;
          const url = window.prompt('URL', previousUrl);
          if (url === null) {
            return; // cancelled
          }
          if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
          }
          editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        }}
        style={btnStyle(editor.isActive('link'))}
        title="Add Link"
      >
        <LinkIcon size={16} />
      </button>
    </div>
  );
};

export function TipTapEditor({ content, onChange, onSuggestionMatch, editorRef }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      SecretBlock,
      StatBlock,
      SlashCommand.configure({
        suggestion,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'editor-link',
        },
      }),
      Placeholder.configure({
        placeholder: "Start writing your world's lore... Type '/' for commands",
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const text = editor.getText();
      onChange(html, text);
      
      if (onSuggestionMatch) {
        // Send last 150 characters for AI linking
        const context = text.slice(-150);
        onSuggestionMatch(context);
      }
    },
    // Prevent unmounting re-render issues
    immediatelyRender: false,
  });

  // Expose editor instance to parent if ref provided
  if (editorRef && editor) {
    editorRef.current = editor;
  }

  // Update effect for external prop changes (if needed, but usually TipTap handles its own state)
  // We only run this if content drastically changes (e.g., switching articles)
  // Need to be careful not to reset cursor position while typing
  if (editor && content !== editor.getHTML() && !editor.isFocused) {
     setTimeout(() => editor.commands.setContent(content), 0);
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%', 
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      backgroundColor: 'var(--bg-primary)',
      overflow: 'hidden'
    }}>
      <MenuBar editor={editor} />
      <div style={{ flex: 1, padding: '16px 24px', overflowY: 'auto' }}>
        <EditorContent 
          editor={editor} 
          className="tiptap-content" 
          style={{ minHeight: '100%', outline: 'none' }} 
        />
      </div>
    </div>
  );
}
