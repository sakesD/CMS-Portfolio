'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Block, useEditorStore } from '@/stores/editor-store';
import { GripVertical, Trash2, Copy } from 'lucide-react';
import { BlockRenderer } from './BlockRenderer';

interface SortableBlockProps {
  block: Block;
  isSelected: boolean;
  onSelect: () => void;
}

export function SortableBlock({ block, isSelected, onSelect }: SortableBlockProps) {
  const { removeBlock, addBlock } = useEditorStore();
  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    marginBottom: '16px',
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Create a new block of same type at next position
    const store = useEditorStore.getState();
    const idx = store.blocks.findIndex(b => b.id === block.id);
    store.addBlock(block.type, idx + 1);
    // Copy content to newly added block
    const newBlocks = useEditorStore.getState().blocks;
    const newBlock = newBlocks[idx + 1];
    if (newBlock) {
      store.updateBlockContent(newBlock.id, block.content);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`editor-block ${isSelected ? 'selected' : ''}`}
      onClick={(e) => { e.stopPropagation(); onSelect(); }}
    >
      {/* Toolbar */}
      <div className="block-toolbar">
        <button
          className="block-toolbar-btn drag-handle"
          {...attributes}
          {...listeners}
          style={{ cursor: 'grab' }}
          title="Drag to reorder"
        >
          <GripVertical size={12} />
        </button>
        <button className="block-toolbar-btn" onClick={handleDuplicate} title="Duplicate">
          <Copy size={12} />
        </button>
        <button
          className="block-toolbar-btn"
          onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }}
          style={{ color: '#ef4444' }}
          title="Delete"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Block Type Label */}
      <div style={{
        position: 'absolute', top: '-12px', left: '12px',
        background: 'var(--bg-card)', padding: '2px 8px',
        borderRadius: '4px', fontSize: '10px', fontWeight: 600,
        color: 'var(--primary-light)', textTransform: 'uppercase',
        letterSpacing: '0.5px', opacity: isSelected ? 1 : 0,
        transition: 'opacity 0.2s ease'
      }}>
        {block.type}
      </div>

      {/* Block Content */}
      <BlockRenderer block={block} isEditing={isSelected} />
    </div>
  );
}
