'use client';

import { useState, useRef } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { assetApi } from '@/lib/api';
import {
  Settings, Type, Image, Layout, Palette, Upload, X, Loader2, ImagePlus, Trash2
} from 'lucide-react';

export function PropertiesPanel() {
  const { blocks, selectedBlockId, updateBlockContent } = useEditorStore();
  const selectedBlock = blocks.find(b => b.id === selectedBlockId);

  if (!selectedBlock) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '100%', color: 'var(--text-muted)',
        padding: '40px 20px', textAlign: 'center'
      }}>
        <Settings size={32} style={{ marginBottom: '16px', opacity: 0.4 }} />
        <p style={{ fontSize: '13px' }}>Select a block to edit its properties</p>
      </div>
    );
  }

  const update = (field: string, value: any) => {
    updateBlockContent(selectedBlock.id, { [field]: value });
  };

  const renderFields = () => {
    switch (selectedBlock.type) {
      case 'hero':
        return (
          <>
            <FieldGroup label="Title">
              <input className="input" value={selectedBlock.content.title || ''} onChange={(e) => update('title', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Subtitle">
              <textarea className="input" rows={3} value={selectedBlock.content.subtitle || ''} onChange={(e) => update('subtitle', e.target.value)} style={{ resize: 'vertical' }} />
            </FieldGroup>
            <FieldGroup label="CTA Button Text">
              <input className="input" value={selectedBlock.content.ctaText || ''} onChange={(e) => update('ctaText', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="CTA Button URL">
              <input className="input" value={selectedBlock.content.ctaUrl || ''} onChange={(e) => update('ctaUrl', e.target.value)} placeholder="https://..." />
            </FieldGroup>
          </>
        );

      case 'about':
        return (
          <>
            <FieldGroup label="Heading">
              <input className="input" value={selectedBlock.content.heading || ''} onChange={(e) => update('heading', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Body Text">
              <textarea className="input" rows={5} value={selectedBlock.content.body || ''} onChange={(e) => update('body', e.target.value)} style={{ resize: 'vertical' }} />
            </FieldGroup>
            <FieldGroup label="Profile Image">
              <ImageUploadField
                currentImage={selectedBlock.content.image}
                onImageUploaded={(url) => update('image', url)}
                onImageRemoved={() => update('image', null)}
              />
            </FieldGroup>
            <FieldGroup label="Image Layout">
              <select className="input" value={selectedBlock.content.layout || 'right'} onChange={(e) => update('layout', e.target.value)}>
                <option value="left">Image Left</option>
                <option value="right">Image Right</option>
              </select>
            </FieldGroup>
          </>
        );

      case 'text':
        return (
          <>
            <FieldGroup label="Content">
              <textarea className="input" rows={8} value={selectedBlock.content.content?.replace(/<[^>]*>/g, '') || ''} onChange={(e) => update('content', `<p>${e.target.value}</p>`)} style={{ resize: 'vertical' }} />
            </FieldGroup>
            <FieldGroup label="Alignment">
              <select className="input" value={selectedBlock.content.alignment || 'left'} onChange={(e) => update('alignment', e.target.value)}>
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </FieldGroup>
          </>
        );

      case 'gallery':
        return (
          <>
            <FieldGroup label="Columns">
              <select className="input" value={selectedBlock.content.columns || 3} onChange={(e) => update('columns', parseInt(e.target.value))}>
                <option value={2}>2 Columns</option>
                <option value={3}>3 Columns</option>
                <option value={4}>4 Columns</option>
              </select>
            </FieldGroup>
            <FieldGroup label="Gap (px)">
              <input className="input" type="number" value={selectedBlock.content.gap || 16} onChange={(e) => update('gap', parseInt(e.target.value))} />
            </FieldGroup>
            <GalleryImageManager
              images={selectedBlock.content.images || []}
              onImagesChange={(images) => update('images', images)}
            />
          </>
        );

      case 'skills':
        return (
          <>
            <FieldGroup label="Section Heading">
              <input className="input" value={selectedBlock.content.heading || ''} onChange={(e) => update('heading', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Layout">
              <select className="input" value={selectedBlock.content.layout || 'grid'} onChange={(e) => update('layout', e.target.value)}>
                <option value="grid">Grid</option>
                <option value="list">List</option>
              </select>
            </FieldGroup>
            <div style={{ marginTop: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                Skills ({(selectedBlock.content.skills || []).length})
              </label>
              {(selectedBlock.content.skills || []).map((skill: any, i: number) => (
                <div key={i} style={{ display: 'flex', gap: '6px', marginBottom: '6px', alignItems: 'center' }}>
                  <input className="input" style={{ flex: 1, padding: '8px 10px', fontSize: '12px' }} value={skill.name} onChange={(e) => {
                    const updatedSkills = [...selectedBlock.content.skills];
                    updatedSkills[i] = { ...updatedSkills[i], name: e.target.value };
                    update('skills', updatedSkills);
                  }} />
                  <input className="input" type="number" style={{ width: '60px', padding: '8px 6px', fontSize: '12px' }} value={skill.level} min={0} max={100} onChange={(e) => {
                    const updatedSkills = [...selectedBlock.content.skills];
                    updatedSkills[i] = { ...updatedSkills[i], level: parseInt(e.target.value) };
                    update('skills', updatedSkills);
                  }} />
                  <button
                    className="block-toolbar-btn"
                    style={{ color: '#ef4444', width: '28px', height: '28px', flexShrink: 0 }}
                    onClick={() => {
                      const updatedSkills = selectedBlock.content.skills.filter((_: any, idx: number) => idx !== i);
                      update('skills', updatedSkills);
                    }}
                    title="Remove skill"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <button className="btn-ghost" style={{ width: '100%', padding: '6px', fontSize: '11px', marginTop: '4px' }}
                onClick={() => update('skills', [...(selectedBlock.content.skills || []), { name: 'New Skill', level: 75, icon: '⭐' }])}
              >
                + Add Skill
              </button>
            </div>
          </>
        );

      case 'projects':
        return (
          <>
            <FieldGroup label="Section Heading">
              <input className="input" value={selectedBlock.content.heading || ''} onChange={(e) => update('heading', e.target.value)} />
            </FieldGroup>
            <div style={{ marginTop: '12px' }}>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                Projects ({(selectedBlock.content.projects || []).length})
              </label>
              {(selectedBlock.content.projects || []).map((project: any, i: number) => (
                <div key={i} className="card" style={{ padding: '12px', marginBottom: '8px' }}>
                  <input className="input" style={{ marginBottom: '6px', padding: '8px 10px', fontSize: '12px' }} placeholder="Project Title" value={project.title} onChange={(e) => {
                    const updated = [...selectedBlock.content.projects];
                    updated[i] = { ...updated[i], title: e.target.value };
                    update('projects', updated);
                  }} />
                  <textarea className="input" rows={2} style={{ marginBottom: '6px', padding: '8px 10px', fontSize: '12px', resize: 'vertical' }} placeholder="Description" value={project.description} onChange={(e) => {
                    const updated = [...selectedBlock.content.projects];
                    updated[i] = { ...updated[i], description: e.target.value };
                    update('projects', updated);
                  }} />
                  <FieldGroup label="Project Image">
                    <ImageUploadField
                      currentImage={project.image}
                      onImageUploaded={(url) => {
                        const updated = [...selectedBlock.content.projects];
                        updated[i] = { ...updated[i], image: url };
                        update('projects', updated);
                      }}
                      onImageRemoved={() => {
                        const updated = [...selectedBlock.content.projects];
                        updated[i] = { ...updated[i], image: null };
                        update('projects', updated);
                      }}
                    />
                  </FieldGroup>
                  <input className="input" style={{ padding: '8px 10px', fontSize: '12px' }} placeholder="URL" value={project.url || ''} onChange={(e) => {
                    const updated = [...selectedBlock.content.projects];
                    updated[i] = { ...updated[i], url: e.target.value };
                    update('projects', updated);
                  }} />
                  <button
                    className="btn-ghost"
                    style={{ width: '100%', padding: '4px', fontSize: '11px', marginTop: '6px', color: '#ef4444' }}
                    onClick={() => {
                      const updated = selectedBlock.content.projects.filter((_: any, idx: number) => idx !== i);
                      update('projects', updated);
                    }}
                  >
                    Remove Project
                  </button>
                </div>
              ))}
              <button className="btn-ghost" style={{ width: '100%', padding: '6px', fontSize: '11px' }}
                onClick={() => update('projects', [...(selectedBlock.content.projects || []), { title: 'New Project', description: '', image: null, url: '', tags: [] }])}
              >
                + Add Project
              </button>
            </div>
          </>
        );

      case 'contact':
        return (
          <>
            <FieldGroup label="Heading">
              <input className="input" value={selectedBlock.content.heading || ''} onChange={(e) => update('heading', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Email">
              <input className="input" type="email" value={selectedBlock.content.email || ''} onChange={(e) => update('email', e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Phone (optional)">
              <input className="input" value={selectedBlock.content.phone || ''} onChange={(e) => update('phone', e.target.value)} />
            </FieldGroup>
          </>
        );

      case 'testimonial':
        return (
          <>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px', display: 'block' }}>
                Testimonials ({(selectedBlock.content.testimonials || []).length})
              </label>
              {(selectedBlock.content.testimonials || []).map((t: any, i: number) => (
                <div key={i} className="card" style={{ padding: '12px', marginBottom: '8px' }}>
                  <textarea className="input" rows={2} style={{ marginBottom: '6px', padding: '8px 10px', fontSize: '12px', resize: 'vertical' }} placeholder="Quote" value={t.quote} onChange={(e) => {
                    const updated = [...selectedBlock.content.testimonials];
                    updated[i] = { ...updated[i], quote: e.target.value };
                    update('testimonials', updated);
                  }} />
                  <input className="input" style={{ marginBottom: '4px', padding: '8px 10px', fontSize: '12px' }} placeholder="Author" value={t.author} onChange={(e) => {
                    const updated = [...selectedBlock.content.testimonials];
                    updated[i] = { ...updated[i], author: e.target.value };
                    update('testimonials', updated);
                  }} />
                  <input className="input" style={{ padding: '8px 10px', fontSize: '12px' }} placeholder="Role / Company" value={t.role || ''} onChange={(e) => {
                    const updated = [...selectedBlock.content.testimonials];
                    updated[i] = { ...updated[i], role: e.target.value };
                    update('testimonials', updated);
                  }} />
                </div>
              ))}
              <button className="btn-ghost" style={{ width: '100%', padding: '6px', fontSize: '11px' }}
                onClick={() => update('testimonials', [...(selectedBlock.content.testimonials || []), { quote: '', author: '', role: '', avatar: null }])}
              >
                + Add Testimonial
              </button>
            </div>
          </>
        );

      default:
        return <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No properties available for this block type.</p>;
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
        <Palette size={14} style={{ color: 'var(--primary-light)' }} />
        <h3 style={{
          fontSize: '11px', fontWeight: 700, textTransform: 'uppercase',
          letterSpacing: '1px', color: 'var(--text-muted)'
        }}>
          {selectedBlock.type} Properties
        </h3>
      </div>
      {renderFields()}
    </div>
  );
}

/* ─── Reusable Single Image Upload ─────────── */
function ImageUploadField({
  currentImage,
  onImageUploaded,
  onImageRemoved,
}: {
  currentImage: string | null;
  onImageUploaded: (url: string) => void;
  onImageRemoved: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { data } = await assetApi.upload(file);
      onImageUploaded(data.webUrl || data.originalUrl);
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{ display: 'none' }} />
      {currentImage ? (
        <div style={{ position: 'relative' }}>
          <img
            src={currentImage}
            alt="Uploaded"
            style={{
              width: '100%', height: '100px', objectFit: 'cover',
              borderRadius: '8px', border: '1px solid var(--border-subtle)'
            }}
          />
          <button
            onClick={onImageRemoved}
            style={{
              position: 'absolute', top: '4px', right: '4px',
              width: '24px', height: '24px', borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.9)', border: 'none',
              color: 'white', cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center'
            }}
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <button
          className="btn-ghost"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          style={{
            width: '100%', padding: '16px', fontSize: '12px',
            border: '2px dashed var(--border-subtle)', borderRadius: '8px',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px'
          }}
        >
          {uploading ? (
            <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</>
          ) : (
            <><Upload size={16} /> Click to upload image</>
          )}
        </button>
      )}
    </div>
  );
}

/* ─── Gallery Multi-Image Manager ──────────── */
function GalleryImageManager({
  images,
  onImagesChange,
}: {
  images: string[];
  onImagesChange: (images: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const newImages = [...images];
      for (const file of Array.from(files)) {
        const { data } = await assetApi.upload(file);
        newImages.push(data.webUrl || data.originalUrl);
      }
      onImagesChange(newImages);
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onImagesChange(updated);
  };

  return (
    <div style={{ marginTop: '12px' }}>
      <label style={{
        fontSize: '12px', fontWeight: 500,
        color: 'var(--text-secondary)', marginBottom: '8px', display: 'block'
      }}>
        Images ({images.length})
      </label>

      {/* Image thumbnails grid */}
      {images.length > 0 && (
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '6px', marginBottom: '10px'
        }}>
          {images.map((img, i) => (
            <div key={i} style={{ position: 'relative', aspectRatio: '1' }}>
              <img
                src={img}
                alt={`Gallery ${i + 1}`}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  borderRadius: '6px', border: '1px solid var(--border-subtle)'
                }}
              />
              <button
                onClick={() => removeImage(i)}
                style={{
                  position: 'absolute', top: '2px', right: '2px',
                  width: '20px', height: '20px', borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.9)', border: 'none',
                  color: 'white', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  padding: 0
                }}
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Upload button */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleUpload}
        style={{ display: 'none' }}
      />
      <button
        className="btn-ghost"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        style={{
          width: '100%', padding: '14px', fontSize: '12px',
          border: '2px dashed var(--border-subtle)', borderRadius: '8px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: '6px', cursor: uploading ? 'wait' : 'pointer'
        }}
      >
        {uploading ? (
          <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Uploading images...</>
        ) : (
          <><ImagePlus size={18} /> Click to add images</>
        )}
      </button>
      <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
        Supports JPEG, PNG, WebP, GIF · Max 20MB each
      </p>
    </div>
  );
}

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{
        display: 'block', fontSize: '12px', fontWeight: 500,
        color: 'var(--text-secondary)', marginBottom: '6px'
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}
