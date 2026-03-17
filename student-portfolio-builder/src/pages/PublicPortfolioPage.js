import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MinimalLayout } from '../layouts/MinimalLayout';
import { ModernLayout } from '../layouts/ModernLayout';
import { apiRequest } from '../lib/api';

export function PublicPortfolioPage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest(`/api/public/${encodeURIComponent(username || '')}`);
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Not found');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [username]);

  const body = useMemo(() => {
    const portfolio = data?.published || null;
    if (!portfolio) return null;
    return portfolio.theme === 'minimal' ? <MinimalLayout portfolio={portfolio} /> : <ModernLayout portfolio={portfolio} />;
  }, [data]);

  if (loading) {
    return (
      <div className="appShell">
        <main className="container">
          <div className="card emptyBig">
            <div className="emptyTitle">Loading…</div>
            <div className="muted">Fetching {username}'s portfolio.</div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !data?.published) {
    return (
      <div className="appShell">
        <main className="container">
          <div className="card emptyBig">
            <div className="emptyTitle">Portfolio not found</div>
            <div className="muted">This user has not published yet.</div>
          </div>
        </main>
      </div>
    );
  }

  return <div>{body}</div>;
}

