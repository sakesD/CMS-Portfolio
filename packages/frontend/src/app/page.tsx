'use client';

import Link from 'next/link';
import { Sparkles, Layers, Zap, ArrowRight, MousePointerClick, Image, Globe } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-dark)' }}>
      {/* Navigation */}
      <nav className="glass-strong fixed top-0 left-0 right-0 z-50" style={{ padding: '16px 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'var(--gradient-primary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: '18px'
            }}>
              <Sparkles size={20} color="white" />
            </div>
            <span style={{ fontSize: '20px', fontWeight: 700, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Folio
            </span>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/login" className="btn-ghost" style={{ fontSize: '13px', padding: '8px 20px' }}>
              Sign In
            </Link>
            <Link href="/register" className="btn-primary" style={{ fontSize: '13px', padding: '8px 20px' }}>
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '120px 24px 80px',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Animated background orbs */}
        <div style={{
          position: 'absolute', top: '15%', left: '20%', width: '400px', height: '400px',
          borderRadius: '50%', background: 'rgba(99, 102, 241, 0.08)',
          filter: 'blur(80px)', animation: 'float 8s ease-in-out infinite'
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '15%', width: '350px', height: '350px',
          borderRadius: '50%', background: 'rgba(6, 182, 212, 0.06)',
          filter: 'blur(80px)', animation: 'float 10s ease-in-out infinite reverse'
        }} />

        <div className="animate-fade-in" style={{ position: 'relative', zIndex: 1, maxWidth: '800px' }}>
          <div className="badge badge-primary" style={{ marginBottom: '24px', display: 'inline-flex', gap: '6px' }}>
            <Sparkles size={12} /> Visual Portfolio Builder
          </div>
          <h1 style={{
            fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 800,
            lineHeight: 1.1, marginBottom: '24px',
            background: 'linear-gradient(135deg, #f1f5f9 0%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            Build Portfolios<br />
            <span style={{
              background: 'var(--gradient-primary)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
            }}>
              That Wow
            </span>
          </h1>
          <p style={{
            fontSize: '18px', color: 'var(--text-secondary)',
            lineHeight: 1.7, marginBottom: '40px', maxWidth: '560px', margin: '0 auto 40px'
          }}>
            Drag, drop, and publish stunning portfolio sites in minutes. 
            High-resolution image processing, real-time editing, and custom subdomains — all built in.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register" className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
              Start Building Free <ArrowRight size={18} />
            </Link>
            <Link href="#features" className="btn-ghost" style={{ padding: '14px 32px', fontSize: '16px' }}>
              See Features
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        padding: '100px 24px', maxWidth: '1200px', margin: '0 auto'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '16px' }}>
            Everything You Need
          </h2>
          <p style={{ fontSize: '16px', color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
            Professional-grade tools to create portfolios that stand out
          </p>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }}>
          {[
            {
              icon: <MousePointerClick size={24} />,
              title: 'Drag & Drop Editor',
              description: 'Intuitive visual editor with real-time preview. Drag blocks, edit content inline, and see changes instantly.',
              gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            },
            {
              icon: <Image size={24} />,
              title: '4K Image Pipeline',
              description: 'Upload high-res images — we automatically generate thumbnails, web-optimized, and full-resolution variants.',
              gradient: 'linear-gradient(135deg, #06b6d4, #22d3ee)',
            },
            {
              icon: <Globe size={24} />,
              title: 'Custom Subdomains',
              description: 'Every portfolio gets its own subdomain. Share your.platformkita.com with the world.',
              gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
            },
            {
              icon: <Layers size={24} />,
              title: '8 Block Types',
              description: 'Hero banners, galleries, project showcases, testimonials, skills bars, and more — ready to customize.',
              gradient: 'linear-gradient(135deg, #10b981, #34d399)',
            },
            {
              icon: <Zap size={24} />,
              title: 'Auto-Save',
              description: 'Never lose your work. Changes are automatically saved with smart debouncing and undo/redo history.',
              gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
            },
            {
              icon: <Sparkles size={24} />,
              title: 'SEO Optimized',
              description: 'Built-in SEO metadata editor, semantic HTML, and blazing-fast loading via CDN distribution.',
              gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
            },
          ].map((feature, i) => (
            <div key={i} className="card" style={{ animationDelay: `${i * 100}ms` }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: feature.gradient, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                marginBottom: '20px', color: 'white'
              }}>
                {feature.icon}
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '100px 24px', textAlign: 'center',
        background: 'linear-gradient(180deg, transparent 0%, rgba(99, 102, 241, 0.05) 100%)'
      }}>
        <h2 style={{ fontSize: '36px', fontWeight: 700, marginBottom: '16px' }}>
          Ready to Build?
        </h2>
        <p style={{ fontSize: '16px', color: 'var(--text-secondary)', marginBottom: '32px' }}>
          Create your first portfolio in under 5 minutes.
        </p>
        <Link href="/register" className="btn-primary" style={{ padding: '16px 40px', fontSize: '16px' }}>
          Get Started Free <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px 24px', borderTop: '1px solid var(--border-subtle)',
        textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px'
      }}>
        © {new Date().getFullYear()} Folio. Built with Next.js, NestJS & PostgreSQL.
      </footer>
    </div>
  );
}
