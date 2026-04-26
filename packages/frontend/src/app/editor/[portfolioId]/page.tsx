'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { useEditorStore, Block } from '@/stores/editor-store';
import { portfolioApi, pageApi, blockApi } from '@/lib/api';
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors, DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { SortableBlock } from '@/components/editor/SortableBlock';
import { BlockPalette } from '@/components/editor/BlockPalette';
import { PropertiesPanel } from '@/components/editor/PropertiesPanel';
import {
  ArrowLeft, Save, Eye, Undo2, Redo2, Loader2, Check,
  PanelLeftClose, PanelRightClose, Sparkles, ChevronDown
} from 'lucide-react';

interface PortfolioData {
  id: string;
  title: string;
  slug: string;
  pages: { id: string; title: string; slug: string; blocks: any[] }[];
}

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const portfolioId = params.portfolioId as string;

  const { isAuthenticated, loadUser, isLoading: authLoading } = useAuthStore();
  const {
    blocks, selectedBlockId, isDirty, isSaving,
    setBlocks, setPageId, addBlock, reorderBlocks,
    selectBlock, saveToServer, undo, redo, canUndo, canRedo
  } = useEditorStore();

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [pageMenuOpen, setPageMenuOpen] = useState(false);

  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && portfolioId) {
      loadPortfolio();
    }
  }, [isAuthenticated, portfolioId]);

  // Auto-save with debounce
  useEffect(() => {
    if (isDirty && activePageId) {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveToServer();
      }, 2000);
    }
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [isDirty, blocks]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
        if (e.key === 'z' && e.shiftKey) { e.preventDefault(); redo(); }
        if (e.key === 'y') { e.preventDefault(); redo(); }
        if (e.key === 's') { e.preventDefault(); saveToServer(); }
      }
      if (e.key === 'Escape') selectBlock(null);
      if (e.key === 'Delete' && selectedBlockId) {
        useEditorStore.getState().removeBlock(selectedBlockId);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedBlockId]);

  const loadPortfolio = async () => {
    try {
      const { data } = await portfolioApi.get(portfolioId);
      setPortfolio(data);

      // Load first page
      if (data.pages.length > 0) {
        const firstPage = data.pages[0];
        setActivePageId(firstPage.id);
        setPageId(firstPage.id);
        setBlocks(firstPage.blocks || []);
      }
    } catch (error) {
      console.error('Failed to load portfolio:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const switchPage = async (pageId: string) => {
    if (pageId === activePageId) return;

    // Save current page first if dirty
    if (isDirty) await saveToServer();

    try {
      const { data } = await pageApi.get(pageId);
      setActivePageId(pageId);
      setPageId(pageId);
      setBlocks(data.blocks || []);
      setPageMenuOpen(false);
    } catch (err) {
      console.error('Failed to switch page:', err);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderBlocks(active.id as string, over.id as string);
    }
  };

  const activePage = portfolio?.pages.find(p => p.id === activePageId);

  if (authLoading || loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px' }} />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Editor Top Bar */}
      <header className="glass-strong" style={{
        padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid var(--border-subtle)', flexShrink: 0, zIndex: 50
      }}>
        {/* Left: Back + Portfolio Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => router.push('/dashboard')} className="block-toolbar-btn" style={{ width: '32px', height: '32px' }}>
            <ArrowLeft size={14} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} style={{ color: 'var(--primary-light)' }} />
            <span style={{ fontSize: '14px', fontWeight: 600 }}>{portfolio?.title}</span>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>·</span>

          {/* Page Switcher */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setPageMenuOpen(!pageMenuOpen)}
              className="btn-ghost"
              style={{ padding: '4px 12px', fontSize: '12px', gap: '4px' }}
            >
              {activePage?.title || 'Select Page'} <ChevronDown size={12} />
            </button>
            {pageMenuOpen && (
              <div className="glass-strong animate-scale-in" style={{
                position: 'absolute', top: '100%', left: 0, marginTop: '4px',
                borderRadius: '10px', overflow: 'hidden', minWidth: '160px', zIndex: 100
              }}>
                {portfolio?.pages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => switchPage(page.id)}
                    style={{
                      display: 'block', width: '100%', padding: '8px 16px',
                      background: page.id === activePageId ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                      border: 'none', color: 'var(--text-primary)', cursor: 'pointer',
                      fontSize: '13px', textAlign: 'left',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = page.id === activePageId ? 'rgba(99, 102, 241, 0.15)' : 'transparent')}
                  >
                    {page.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Undo/Redo + Save Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={undo} disabled={!canUndo()} className="block-toolbar-btn" style={{ opacity: canUndo() ? 1 : 0.3, width: '32px', height: '32px' }} title="Undo (Ctrl+Z)">
            <Undo2 size={14} />
          </button>
          <button onClick={redo} disabled={!canRedo()} className="block-toolbar-btn" style={{ opacity: canRedo() ? 1 : 0.3, width: '32px', height: '32px' }} title="Redo (Ctrl+Y)">
            <Redo2 size={14} />
          </button>

          <div className={`save-indicator ${isSaving ? 'saving' : isDirty ? '' : 'saved'}`}>
            {isSaving ? (
              <><Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</>
            ) : isDirty ? (
              <><span style={{ opacity: 0.5 }}>●</span> Unsaved changes</>
            ) : (
              <><Check size={12} /> Saved</>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button onClick={() => setLeftPanelOpen(!leftPanelOpen)} className="block-toolbar-btn" style={{ width: '32px', height: '32px' }} title="Toggle Blocks Panel">
            <PanelLeftClose size={14} />
          </button>
          <button onClick={() => setRightPanelOpen(!rightPanelOpen)} className="block-toolbar-btn" style={{ width: '32px', height: '32px' }} title="Toggle Properties Panel">
            <PanelRightClose size={14} />
          </button>
          <button onClick={() => saveToServer()} className="btn-primary" style={{ padding: '6px 16px', fontSize: '12px' }} disabled={!isDirty}>
            <Save size={14} /> Save
          </button>
        </div>
      </header>

      {/* Editor Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Panel — Block Palette */}
        {leftPanelOpen && (
          <aside className="glass animate-slide-in" style={{
            width: '260px', flexShrink: 0, overflowY: 'auto',
            borderRight: '1px solid var(--border-subtle)', padding: '16px'
          }}>
            <BlockPalette onAddBlock={(type) => addBlock(type)} />
          </aside>
        )}

        {/* Canvas */}
        <main
          style={{
            flex: 1, overflowY: 'auto', padding: '32px',
            background: 'rgba(0, 0, 0, 0.2)'
          }}
          onClick={() => selectBlock(null)}
        >
          <div style={{ maxWidth: '900px', margin: '0 auto', minHeight: '60vh' }}>
            {blocks.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '120px 40px',
                border: '2px dashed var(--border-subtle)', borderRadius: '16px',
                color: 'var(--text-muted)'
              }}>
                <p style={{ fontSize: '16px', marginBottom: '8px' }}>
                  Your canvas is empty
                </p>
                <p style={{ fontSize: '13px' }}>
                  Drag blocks from the left panel or click to add
                </p>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                  {blocks.map((block) => (
                    <SortableBlock
                      key={block.id}
                      block={block}
                      isSelected={block.id === selectedBlockId}
                      onSelect={() => { selectBlock(block.id); }}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </main>

        {/* Right Panel — Properties */}
        {rightPanelOpen && (
          <aside className="glass animate-slide-in" style={{
            width: '300px', flexShrink: 0, overflowY: 'auto',
            borderLeft: '1px solid var(--border-subtle)', padding: '16px'
          }}>
            <PropertiesPanel />
          </aside>
        )}
      </div>
    </div>
  );
}
