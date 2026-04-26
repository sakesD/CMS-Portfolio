'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { portfolioApi } from '@/lib/api';
import { BlockRenderer } from '@/components/editor/BlockRenderer';
import { useAuthStore } from '@/stores/auth-store';

export default function PreviewPage() {
  const params = useParams();
  const portfolioId = params.portfolioId as string;
  const { loadUser } = useAuthStore();

  const [portfolio, setPortfolio] = useState<any>(null);
  const [activePage, setActivePage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (portfolioId) loadPortfolio();
  }, [portfolioId]);

  const loadPortfolio = async () => {
    try {
      const { data } = await portfolioApi.get(portfolioId);
      setPortfolio(data);
      if (data.pages?.length > 0) {
        setActivePage(data.pages[0]);
      }
    } catch (err) {
      console.error('Failed to load preview:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px' }} />
      </div>
    );
  }

  if (!portfolio || !activePage) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        Portfolio not found
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Preview Nav */}
      {portfolio.pages?.length > 1 && (
        <nav className="glass-strong" style={{
          position: 'sticky', top: 0, zIndex: 50,
          padding: '12px 24px', display: 'flex', justifyContent: 'center', gap: '8px',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          {portfolio.pages.map((page: any) => (
            <button
              key={page.id}
              onClick={() => setActivePage(page)}
              style={{
                padding: '6px 16px', borderRadius: '8px', border: 'none',
                background: page.id === activePage.id ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: page.id === activePage.id ? 'var(--primary-light)' : 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                transition: 'all 0.2s ease'
              }}
            >
              {page.title}
            </button>
          ))}
        </nav>
      )}

      {/* Rendered Blocks */}
      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
        {(activePage.blocks || [])
          .sort((a: any, b: any) => a.orderIndex - b.orderIndex)
          .map((block: any) => (
            <div key={block.id} style={{ marginBottom: '24px' }}>
              <BlockRenderer block={block} />
            </div>
          ))}
      </main>
    </div>
  );
}
