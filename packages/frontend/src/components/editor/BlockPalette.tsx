'use client';

import {
  Layout, Type, Image, Code2, Star, FolderOpen, MessageSquare, Mail,
  Sparkles
} from 'lucide-react';

interface BlockPaletteProps {
  onAddBlock: (type: string) => void;
}

const BLOCK_TYPES = [
  { type: 'hero', label: 'Hero Banner', icon: <Layout size={18} />, color: '#6366f1', desc: 'Full-width hero with CTA' },
  { type: 'about', label: 'About', icon: <Sparkles size={18} />, color: '#8b5cf6', desc: 'Bio section with image' },
  { type: 'text', label: 'Rich Text', icon: <Type size={18} />, color: '#06b6d4', desc: 'Formatted text content' },
  { type: 'gallery', label: 'Gallery', icon: <Image size={18} />, color: '#10b981', desc: 'Image grid with lightbox' },
  { type: 'skills', label: 'Skills', icon: <Code2 size={18} />, color: '#f59e0b', desc: 'Skills & tech showcase' },
  { type: 'projects', label: 'Projects', icon: <FolderOpen size={18} />, color: '#ef4444', desc: 'Project cards grid' },
  { type: 'testimonial', label: 'Testimonials', icon: <MessageSquare size={18} />, color: '#ec4899', desc: 'Client testimonials' },
  { type: 'contact', label: 'Contact', icon: <Mail size={18} />, color: '#14b8a6', desc: 'Contact info & form' },
];

export function BlockPalette({ onAddBlock }: BlockPaletteProps) {
  return (
    <div>
      <h3 style={{
        fontSize: '11px', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '16px'
      }}>
        Add Blocks
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {BLOCK_TYPES.map((item) => (
          <button
            key={item.type}
            onClick={() => onAddBlock(item.type)}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '10px 12px', borderRadius: '10px',
              background: 'transparent', border: '1px solid transparent',
              color: 'var(--text-primary)', cursor: 'pointer',
              transition: 'all 0.2s ease', textAlign: 'left', width: '100%'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
              e.currentTarget.style.borderColor = 'var(--border-subtle)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <div style={{
              width: '36px', height: '36px', borderRadius: '8px',
              background: `${item.color}18`, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              color: item.color, flexShrink: 0
            }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 500 }}>{item.label}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
