'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicApi } from '@/lib/api';
import { BlockRenderer } from '@/components/editor/BlockRenderer';

export default function PublicPortfolioPage() {
  const params = useParams();
  const username = params.username as string;
  const [data, setData] = useState<any>(null);
  const [activePage, setActivePage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPortfolio();
  }, [username]);

  const loadPortfolio = async () => {
    try {
      const { data: portfolioData } = await publicApi.getPortfolio(username);
      setData(portfolioData);

      // Load first page's blocks
      if (portfolioData.portfolio.pages.length > 0) {
        const firstSlug = portfolioData.portfolio.pages[0].slug;
        const { data: pageData } = await publicApi.getPage(username, firstSlug);
        setActivePage(pageData.page);
      }
    } catch (err) {
      setError('Portfolio not found');
    } finally {
      setLoading(false);
    }
  };

  const switchPage = async (slug: string) => {
    try {
      const { data: pageData } = await publicApi.getPage(username, slug);
      setActivePage(pageData.page);
    } catch (err) {
      console.error('Failed to load page:', err);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '32px', height: '32px' }} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        color: 'var(--text-muted)', gap: '16px'
      }}>
        <h1 style={{ fontSize: '48px', fontWeight: 800, color: 'var(--text-primary)' }}>404</h1>
        <p>Portfolio not found</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Navigation */}
      {data.portfolio.pages.length > 1 && (
        <nav className="glass-strong" style={{
          position: 'sticky', top: 0, zIndex: 50,
          padding: '12px 24px', display: 'flex', justifyContent: 'center', gap: '8px',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          <span style={{
            fontSize: '14px', fontWeight: 600, marginRight: '24px',
            background: 'var(--gradient-primary)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            {data.portfolio.title}
          </span>
          {data.portfolio.pages.map((page: any) => (
            <button
              key={page.id}
              onClick={() => switchPage(page.slug)}
              style={{
                padding: '6px 16px', borderRadius: '8px', border: 'none',
                background: activePage?.id === page.id ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                color: activePage?.id === page.id ? 'var(--primary-light)' : 'var(--text-secondary)',
                cursor: 'pointer', fontSize: '13px', fontWeight: 500
              }}
            >
              {page.title}
            </button>
          ))}
        </nav>
      )}

      {/* Page Content */}
      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
        {activePage?.blocks
          ?.sort((a: any, b: any) => a.orderIndex - b.orderIndex)
          .map((block: any) => (
            <div key={block.id} style={{ marginBottom: '24px' }}>
              <BlockRenderer block={block} />
            </div>
          ))}
      </main>

      {/* Footer */}
      <footer style={{
        padding: '24px', borderTop: '1px solid var(--border-subtle)',
        textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px'
      }}>
        Built with Folio
      </footer>
    </div>
  );
}
