import { Node, mergeAttributes } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    statBlock: {
      setStatBlock: () => ReturnType;
      toggleStatBlock: () => ReturnType;
      unsetStatBlock: () => ReturnType;
    };
  }
}

export const StatBlock = Node.create({
  name: 'statBlock',

  group: 'block',

  content: 'block+',

  defining: true,

  parseHTML() {
    return [
      { tag: 'div[data-type="stat-block"]' },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'stat-block', class: 'rpg-stat-block' }), 0];
  },

  addCommands() {
    return {
      setStatBlock: () => ({ commands }) => {
        return commands.wrapIn(this.name);
      },
      toggleStatBlock: () => ({ commands }) => {
        return commands.toggleWrap(this.name);
      },
      unsetStatBlock: () => ({ commands }) => {
        return commands.lift(this.name);
      },
    };
  },
});
