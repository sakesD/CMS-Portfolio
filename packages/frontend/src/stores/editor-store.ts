import { create } from 'zustand';
import { blockApi } from '../lib/api';

export interface Block {
  id: string;
  pageId: string;
  type: string;
  orderIndex: number;
  content: Record<string, any>;
  styleOverrides?: Record<string, any>;
}

interface EditorState {
  // State
  blocks: Block[];
  selectedBlockId: string | null;
  isDirty: boolean;
  isSaving: boolean;
  pageId: string | null;

  // Track blocks deleted locally that need to be removed on server
  deletedBlockIds: string[];

  // History for undo/redo
  history: Block[][];
  historyIndex: number;

  // Actions
  setBlocks: (blocks: Block[]) => void;
  setPageId: (pageId: string) => void;
  addBlock: (type: string, index?: number) => void;
  updateBlockContent: (id: string, content: Partial<Record<string, any>>) => void;
  updateBlockStyle: (id: string, style: Record<string, any>) => void;
  removeBlock: (id: string) => void;
  reorderBlocks: (activeId: string, overId: string) => void;
  selectBlock: (id: string | null) => void;
  saveToServer: () => Promise<void>;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const generateTempId = () => `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const getDefaultContent = (type: string): Record<string, any> => {
  const defaults: Record<string, Record<string, any>> = {
    hero: {
      title: 'Your Headline Here',
      subtitle: 'A brief description of what you do',
      backgroundImage: null,
      ctaText: 'Learn More',
      ctaUrl: '#',
    },
    about: {
      heading: 'About Me',
      body: 'Tell your story here...',
      image: null,
      layout: 'right',
    },
    gallery: {
      images: [],
      columns: 3,
      gap: 16,
      lightbox: true,
    },
    text: {
      content: '<p>Start writing here...</p>',
      alignment: 'left',
    },
    skills: {
      heading: 'Skills & Technologies',
      skills: [
        { name: 'Skill 1', level: 80, icon: '⭐' },
      ],
      layout: 'grid',
    },
    projects: {
      heading: 'Featured Projects',
      projects: [],
    },
    testimonial: {
      testimonials: [],
    },
    contact: {
      heading: 'Get In Touch',
      email: '',
      phone: null,
      socials: [],
      formEnabled: false,
    },
  };
  return defaults[type] || {};
};

export const useEditorStore = create<EditorState>((set, get) => ({
  blocks: [],
  selectedBlockId: null,
  isDirty: false,
  isSaving: false,
  pageId: null,
  deletedBlockIds: [],
  history: [],
  historyIndex: -1,

  setPageId: (pageId) => set({ pageId }),

  setBlocks: (blocks) => {
    set({
      blocks,
      isDirty: false,
      deletedBlockIds: [],
      history: [blocks],
      historyIndex: 0,
      selectedBlockId: null,
    });
  },

  addBlock: (type, index) => {
    const state = get();
    const newBlock: Block = {
      id: generateTempId(),
      pageId: state.pageId || '',
      type,
      orderIndex: index ?? state.blocks.length,
      content: getDefaultContent(type),
      styleOverrides: {},
    };

    const newBlocks = [...state.blocks];
    const insertAt = index ?? newBlocks.length;
    newBlocks.splice(insertAt, 0, newBlock);

    // Re-index
    const reindexed = newBlocks.map((b, i) => ({ ...b, orderIndex: i }));
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), reindexed];

    set({
      blocks: reindexed,
      isDirty: true,
      selectedBlockId: newBlock.id,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  updateBlockContent: (id, content) => {
    const state = get();
    const newBlocks = state.blocks.map((b) =>
      b.id === id ? { ...b, content: { ...b.content, ...content } } : b,
    );
    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newBlocks];

    set({
      blocks: newBlocks,
      isDirty: true,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  updateBlockStyle: (id, style) => {
    const state = get();
    const newBlocks = state.blocks.map((b) =>
      b.id === id
        ? { ...b, styleOverrides: { ...(b.styleOverrides || {}), ...style } }
        : b,
    );
    set({ blocks: newBlocks, isDirty: true });
  },

  removeBlock: (id) => {
    const state = get();
    const newBlocks = state.blocks
      .filter((b) => b.id !== id)
      .map((b, i) => ({ ...b, orderIndex: i }));

    const newHistory = [...state.history.slice(0, state.historyIndex + 1), newBlocks];

    // Track the deleted block ID for server-side deletion (only for persisted blocks, not temp ones)
    const newDeletedIds = id.startsWith('temp_')
      ? state.deletedBlockIds
      : [...state.deletedBlockIds, id];

    set({
      blocks: newBlocks,
      isDirty: true,
      deletedBlockIds: newDeletedIds,
      selectedBlockId: state.selectedBlockId === id ? null : state.selectedBlockId,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  reorderBlocks: (activeId, overId) => {
    const state = get();
    const oldIndex = state.blocks.findIndex((b) => b.id === activeId);
    const newIndex = state.blocks.findIndex((b) => b.id === overId);

    if (oldIndex === -1 || newIndex === -1) return;

    const newBlocks = [...state.blocks];
    const [moved] = newBlocks.splice(oldIndex, 1);
    newBlocks.splice(newIndex, 0, moved);
    const reindexed = newBlocks.map((b, i) => ({ ...b, orderIndex: i }));

    const newHistory = [...state.history.slice(0, state.historyIndex + 1), reindexed];

    set({
      blocks: reindexed,
      isDirty: true,
      history: newHistory,
      historyIndex: newHistory.length - 1,
    });
  },

  selectBlock: (id) => set({ selectedBlockId: id }),

  saveToServer: async () => {
    const state = get();
    if (!state.pageId || !state.isDirty) return;

    set({ isSaving: true });
    try {
      // 1. Delete blocks that were removed locally
      for (const deletedId of state.deletedBlockIds) {
        try {
          await blockApi.delete(deletedId);
        } catch (err: any) {
          // Ignore 404 errors (block already deleted)
          if (err.response?.status !== 404) throw err;
        }
      }

      // 2. Separate temp (new) blocks from existing blocks
      const existingBlocks = state.blocks.filter((b) => !b.id.startsWith('temp_'));
      const newBlocks = state.blocks.filter((b) => b.id.startsWith('temp_'));

      // 3. Batch update existing blocks
      if (existingBlocks.length > 0) {
        await blockApi.batchUpdate(
          state.pageId,
          existingBlocks.map((b) => ({
            id: b.id,
            content: b.content,
            styleOverrides: b.styleOverrides,
            orderIndex: b.orderIndex,
          })),
        );
      }

      // 4. Create new blocks
      for (const block of newBlocks) {
        await blockApi.create(state.pageId, {
          type: block.type,
          content: block.content,
          orderIndex: block.orderIndex,
        });
      }

      // 5. Reload blocks from server to get real IDs
      const { data } = await blockApi.list(state.pageId);
      set({
        blocks: data,
        isDirty: false,
        isSaving: false,
        deletedBlockIds: [],
      });
    } catch (error) {
      console.error('Auto-save failed:', error);
      set({ isSaving: false });
    }
  },

  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const newIndex = state.historyIndex - 1;
      set({
        blocks: state.history[newIndex],
        historyIndex: newIndex,
        isDirty: true,
      });
    }
  },

  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const newIndex = state.historyIndex + 1;
      set({
        blocks: state.history[newIndex],
        historyIndex: newIndex,
        isDirty: true,
      });
    }
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
}));
