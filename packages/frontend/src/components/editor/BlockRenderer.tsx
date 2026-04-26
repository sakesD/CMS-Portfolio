'use client';

import { Block } from '@/stores/editor-store';
import { ArrowRight, Mail, Globe, Link2, ExternalLink, Quote, Code2 } from 'lucide-react';

interface BlockRendererProps {
  block: Block;
  isEditing?: boolean;
}

export function BlockRenderer({ block, isEditing }: BlockRendererProps) {
  switch (block.type) {
    case 'hero':
      return <HeroBlock content={block.content} />;
    case 'about':
      return <AboutBlock content={block.content} />;
    case 'text':
      return <TextBlock content={block.content} />;
    case 'gallery':
      return <GalleryBlock content={block.content} />;
    case 'skills':
      return <SkillsBlock content={block.content} />;
    case 'projects':
      return <ProjectsBlock content={block.content} />;
    case 'testimonial':
      return <TestimonialBlock content={block.content} />;
    case 'contact':
      return <ContactBlock content={block.content} />;
    default:
      return (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Unknown block type: {block.type}
        </div>
      );
  }
}

/* ─── Hero Block ───────────────────────────── */
function HeroBlock({ content }: { content: any }) {
  return (
    <div style={{
      padding: '80px 40px',
      background: content.backgroundImage
        ? `linear-gradient(rgba(15,15,26,0.7), rgba(15,15,26,0.8)), url(${content.backgroundImage}) center/cover`
        : 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.08) 50%, rgba(6, 182, 212, 0.06) 100%)',
      borderRadius: '16px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute', top: '20%', left: '10%', width: '200px', height: '200px',
        borderRadius: '50%', background: 'rgba(99, 102, 241, 0.08)', filter: 'blur(60px)'
      }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <h1 style={{
          fontSize: '42px', fontWeight: 800, marginBottom: '16px', lineHeight: 1.2,
          background: 'linear-gradient(135deg, #f1f5f9, #cbd5e1)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>
          {content.title || 'Your Headline Here'}
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--text-secondary)', marginBottom: '32px', maxWidth: '600px', margin: '0 auto 32px', lineHeight: 1.6 }}>
          {content.subtitle || 'A brief description of what you do'}
        </p>
        {content.ctaText && (
          <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
            {content.ctaText} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── About Block ──────────────────────────── */
function AboutBlock({ content }: { content: any }) {
  const isImageLeft = content.layout === 'left';
  return (
    <div style={{
      display: 'flex', flexDirection: isImageLeft ? 'row' : 'row-reverse',
      gap: '40px', padding: '48px 32px', alignItems: 'center',
      background: 'rgba(26, 26, 46, 0.4)', borderRadius: '16px'
    }}>
      <div style={{
        width: '200px', height: '200px', borderRadius: '20px', flexShrink: 0,
        background: content.image
          ? `url(${content.image}) center/cover`
          : 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.15))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '48px', color: 'rgba(99, 102, 241, 0.4)'
      }}>
        {!content.image && '👤'}
      </div>
      <div style={{ flex: 1 }}>
        <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '16px' }}>
          {content.heading || 'About Me'}
        </h2>
        <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          {content.body || 'Tell your story here...'}
        </p>
      </div>
    </div>
  );
}

/* ─── Text Block ───────────────────────────── */
function TextBlock({ content }: { content: any }) {
  return (
    <div style={{
      padding: '32px', background: 'rgba(26, 26, 46, 0.3)', borderRadius: '16px',
      textAlign: (content.alignment as any) || 'left'
    }}>
      <div
        style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.8 }}
        dangerouslySetInnerHTML={{ __html: content.content || '<p>Start writing here...</p>' }}
      />
    </div>
  );
}

/* ─── Gallery Block ────────────────────────── */
function GalleryBlock({ content }: { content: any }) {
  const columns = content.columns || 3;
  const gap = content.gap || 16;
  const images = content.images || [];

  return (
    <div style={{ padding: '32px', background: 'rgba(26, 26, 46, 0.3)', borderRadius: '16px' }}>
      {images.length === 0 ? (
        <div style={{
          display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: `${gap}px`
        }}>
          {[1, 2, 3, 4, 5, 6].slice(0, columns * 2).map((_, i) => (
            <div key={i} style={{
              aspectRatio: '4/3', borderRadius: '10px',
              background: `linear-gradient(135deg, hsl(${240 + i * 20}, 40%, 15%), hsl(${250 + i * 20}, 30%, 12%))`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-muted)', fontSize: '24px',
              border: '1px dashed var(--border-subtle)'
            }}>
              📷
            </div>
          ))}
        </div>
      ) : (
        <div style={{
          display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: `${gap}px`
        }}>
          {images.map((img: string, i: number) => (
            <div key={i} style={{
              aspectRatio: '4/3', borderRadius: '10px', overflow: 'hidden',
              position: 'relative', cursor: 'pointer',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}>
              <img
                src={img}
                alt={`Gallery image ${i + 1}`}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover',
                  display: 'block', transition: 'transform 0.3s ease'
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Skills Block ─────────────────────────── */
function SkillsBlock({ content }: { content: any }) {
  const skills = content.skills || [];
  return (
    <div style={{ padding: '48px 32px', background: 'rgba(26, 26, 46, 0.4)', borderRadius: '16px' }}>
      <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '32px', textAlign: 'center' }}>
        {content.heading || 'Skills'}
      </h2>
      {content.layout === 'list' ? (
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          {skills.map((skill: any, i: number) => (
            <div key={i} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '14px', fontWeight: 500 }}>
                  {skill.icon} {skill.name}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--primary-light)' }}>{skill.level}%</span>
              </div>
              <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)' }}>
                <div style={{
                  height: '100%', borderRadius: '3px', width: `${skill.level}%`,
                  background: 'var(--gradient-primary)', transition: 'width 0.8s ease'
                }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
          {skills.map((skill: any, i: number) => (
            <div key={i} style={{
              padding: '16px 12px', borderRadius: '12px', textAlign: 'center',
              background: 'rgba(99, 102, 241, 0.06)', border: '1px solid var(--border-subtle)',
              transition: 'all 0.2s ease'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{skill.icon}</div>
              <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>{skill.name}</div>
              <div style={{ fontSize: '11px', color: 'var(--primary-light)' }}>{skill.level}%</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Projects Block ───────────────────────── */
function ProjectsBlock({ content }: { content: any }) {
  const projects = content.projects || [];
  return (
    <div style={{ padding: '48px 32px', background: 'rgba(26, 26, 46, 0.4)', borderRadius: '16px' }}>
      <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '32px', textAlign: 'center' }}>
        {content.heading || 'Projects'}
      </h2>
      {projects.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
          Add projects via the properties panel →
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
          {projects.map((project: any, i: number) => (
            <div key={i} className="card" style={{ padding: '0', overflow: 'hidden' }}>
              <div style={{
                height: '160px',
                background: project.image
                  ? `url(${project.image}) center/cover`
                  : `linear-gradient(135deg, hsl(${240 + i * 30}, 50%, 15%), hsl(${260 + i * 30}, 40%, 10%))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '32px'
              }}>
                {!project.image && '🚀'}
              </div>
              <div style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '8px' }}>
                  {project.title}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                  {project.description || 'No description'}
                </p>
                {project.tags && project.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                    {project.tags.map((tag: string, j: number) => (
                      <span key={j} className="badge badge-primary" style={{ fontSize: '10px', padding: '2px 8px' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    fontSize: '12px', color: 'var(--primary-light)', textDecoration: 'none'
                  }}>
                    View Project <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Testimonial Block ────────────────────── */
function TestimonialBlock({ content }: { content: any }) {
  const testimonials = content.testimonials || [];
  return (
    <div style={{ padding: '48px 32px', background: 'rgba(26, 26, 46, 0.4)', borderRadius: '16px' }}>
      {testimonials.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
          Add testimonials via the properties panel →
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {testimonials.map((t: any, i: number) => (
            <div key={i} style={{
              padding: '24px', borderRadius: '12px', border: '1px solid var(--border-subtle)',
              background: 'rgba(15, 15, 26, 0.4)'
            }}>
              <Quote size={20} style={{ color: 'var(--primary-light)', marginBottom: '12px', opacity: 0.5 }} />
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '16px', fontStyle: 'italic' }}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: `linear-gradient(135deg, hsl(${240 + i * 40}, 50%, 40%), hsl(${260 + i * 40}, 40%, 30%))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '14px', color: 'white', fontWeight: 600
                }}>
                  {t.author?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{t.author}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Contact Block ────────────────────────── */
function ContactBlock({ content }: { content: any }) {
  const socialIcons: Record<string, React.ReactNode> = {
    github: <Code2 size={18} />,
    linkedin: <Link2 size={18} />,
    twitter: <Globe size={18} />,
  };

  return (
    <div style={{
      padding: '48px 32px', background: 'rgba(26, 26, 46, 0.4)', borderRadius: '16px',
      textAlign: 'center'
    }}>
      <h2 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '16px' }}>
        {content.heading || 'Get In Touch'}
      </h2>
      {content.email && (
        <a href={`mailto:${content.email}`} style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          fontSize: '16px', color: 'var(--primary-light)', textDecoration: 'none',
          marginBottom: '24px'
        }}>
          <Mail size={18} /> {content.email}
        </a>
      )}
      {content.socials && content.socials.length > 0 && (
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
          {content.socials.map((social: any, i: number) => (
            <a key={i} href={social.url} target="_blank" rel="noopener noreferrer" style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--border-subtle)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)', transition: 'all 0.2s ease',
              textDecoration: 'none'
            }}>
              {socialIcons[social.platform] || <ExternalLink size={18} />}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
