'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { portfolioApi } from '@/lib/api';
import {
  Plus, LogOut, Sparkles, ExternalLink, Pencil, Trash2,
  Globe, FileText, Loader2, MoreVertical, Eye, EyeOff
} from 'lucide-react';

interface Portfolio {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  themeConfig: any;
  createdAt: string;
  updatedAt: string;
  _count?: { pages: number };
  pages?: { id: string; title: string; slug: string }[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, loadUser, logout } = useAuthStore();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchPortfolios();
    }
  }, [isAuthenticated]);

  const fetchPortfolios = async () => {
    try {
      const { data } = await portfolioApi.list();
      setPortfolios(data);
    } catch (err) {
      console.error('Failed to load portfolios:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await portfolioApi.create({ title: newTitle });
      setNewTitle('');
      setShowCreateModal(false);
      fetchPortfolios();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create portfolio');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      await portfolioApi.delete(id);
      fetchPortfolios();
    } catch (err) {
      alert('Failed to delete portfolio');
    }
  };

  const togglePublish = async (id: string, isPublished: boolean) => {
    try {
      await portfolioApi.update(id, { isPublished: !isPublished });
      fetchPortfolios();
    } catch (err) {
      alert('Failed to update portfolio');
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px' }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Top Bar */}
      <header className="glass-strong" style={{
        position: 'sticky', top: 0, zIndex: 50,
        padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        borderBottom: '1px solid var(--border-subtle)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'var(--gradient-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center'
          }}>
            <Sparkles size={16} color="white" />
          </div>
          <span style={{ fontSize: '18px', fontWeight: 700, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Folio
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            {user?.email}
          </span>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: 'var(--gradient-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 600, color: 'white'
          }}>
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <button onClick={logout} className="btn-ghost" style={{ padding: '6px 12px', fontSize: '12px' }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '4px' }}>
              My Portfolios
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              {portfolios.length} portfolio{portfolios.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            <Plus size={16} /> New Portfolio
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto' }} />
          </div>
        ) : portfolios.length === 0 ? (
          /* Empty State */
          <div className="card" style={{
            textAlign: 'center', padding: '80px 40px',
            background: 'rgba(26, 26, 46, 0.4)'
          }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '20px',
              background: 'rgba(99, 102, 241, 0.1)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <FileText size={32} style={{ color: 'var(--primary-light)' }} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>
              No portfolios yet
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Create your first portfolio and start showcasing your work
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              <Plus size={16} /> Create Portfolio
            </button>
          </div>
        ) : (
          /* Portfolio Grid */
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
            {portfolios.map((portfolio, i) => (
              <div key={portfolio.id} className="card animate-fade-in" style={{ animationDelay: `${i * 80}ms`, cursor: 'pointer', position: 'relative' }}>
                {/* Status Badge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <span className={`badge ${portfolio.isPublished ? 'badge-success' : 'badge-warning'}`}>
                    {portfolio.isPublished ? '● Published' : '○ Draft'}
                  </span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      onClick={(e) => { e.stopPropagation(); togglePublish(portfolio.id, portfolio.isPublished); }}
                      className="block-toolbar-btn"
                      title={portfolio.isPublished ? 'Unpublish' : 'Publish'}
                    >
                      {portfolio.isPublished ? <EyeOff size={12} /> : <Eye size={12} />}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(portfolio.id, portfolio.title); }}
                      className="block-toolbar-btn"
                      style={{ color: '#ef4444' }}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Title */}
                <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
                  {portfolio.title}
                </h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                  <Globe size={12} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ fontSize: '12px', color: 'var(--primary-light)' }}>
                    {portfolio.slug}.platformkita.com
                  </span>
                </div>

                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                  {portfolio._count?.pages || portfolio.pages?.length || 0} pages · Updated {new Date(portfolio.updatedAt).toLocaleDateString()}
                </p>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => router.push(`/editor/${portfolio.id}`)}
                    className="btn-primary"
                    style={{ flex: 1, justifyContent: 'center', padding: '10px', fontSize: '13px' }}
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  {portfolio.isPublished && (
                    <button
                      onClick={() => window.open(`/preview/${portfolio.id}`, '_blank')}
                      className="btn-ghost"
                      style={{ padding: '10px 16px', fontSize: '13px' }}
                    >
                      <ExternalLink size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)'
        }} onClick={() => setShowCreateModal(false)}>
          <div className="glass-strong animate-scale-in" style={{
            width: '100%', maxWidth: '440px', borderRadius: '16px', padding: '32px'
          }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
              New Portfolio
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Give your portfolio a name. You can change it later.
            </p>

            <form onSubmit={handleCreate}>
              <input
                type="text"
                className="input"
                placeholder="My Creative Portfolio"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                autoFocus
                style={{ marginBottom: '20px' }}
              />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-ghost">
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={creating}>
                  {creating ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <><Plus size={16} /> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
