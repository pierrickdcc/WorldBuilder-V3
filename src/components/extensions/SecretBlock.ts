import { Node, mergeAttributes } from '@tiptap/core';

export interface SecretBlockOptions {
  HTMLAttributes: Record<string, any>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    secretBlock: {
      setSecretBlock: () => ReturnType;
      toggleSecretBlock: () => ReturnType;
      unsetSecretBlock: () => ReturnType;
    };
  }
}

export const SecretBlock = Node.create<SecretBlockOptions>({
  name: 'secretBlock',

  group: 'block',

  content: 'block+',

  defining: true,

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  parseHTML() {
    return [
      { tag: 'div[data-type="secret-block"]' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, { 'data-type': 'secret-block', class: 'secret-block' }),
      ['div', { class: 'secret-content' }, 0],
    ];
  },

  addCommands() {
    return {
      setSecretBlock: () => ({ commands }) => {
        return commands.wrapIn(this.name);
      },
      toggleSecretBlock: () => ({ commands }) => {
        return commands.toggleWrap(this.name);
      },
      unsetSecretBlock: () => ({ commands }) => {
        return commands.lift(this.name);
      },
    };
  },
});
