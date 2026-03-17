import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadPortfolio, savePortfolio } from '../lib/portfolioStore';
import { apiRequest } from '../lib/api';
import { useAuth } from '../auth/AuthContext';

export function usePortfolio() {
  const { token, user } = useAuth();
  const initial = useMemo(() => loadPortfolio(), []);
  const [portfolio, setPortfolio] = useState(initial);
  const [cloud, setCloud] = useState({ loading: true, isPublished: false, publishedAt: null });
  const lastLoadedUser = useRef(null);

  const loadFromCloud = useCallback(async () => {
    if (!token) return;
    const data = await apiRequest('/api/portfolio/me', { token });
    if (data?.draft) {
      setPortfolio(data.draft);
      savePortfolio(data.draft);
    }
    setCloud({ loading: false, isPublished: data.isPublished, publishedAt: data.publishedAt });
  }, [token]);

  useEffect(() => {
    // Always keep a local fallback copy.
    savePortfolio(portfolio);
  }, [portfolio]);

  useEffect(() => {
    if (!token || !user?.id) return;
    if (lastLoadedUser.current === user.id) return;
    lastLoadedUser.current = user.id;
    setCloud((c) => ({ ...c, loading: true }));
    loadFromCloud().catch(() => setCloud((c) => ({ ...c, loading: false })));
  }, [token, user?.id, loadFromCloud]);

  const saveToCloud = useCallback(async () => {
    if (!token) throw new Error('Not authenticated');
    const data = await apiRequest('/api/portfolio/me', { method: 'PUT', token, body: { draft: portfolio } });
    setCloud((c) => ({ ...c, isPublished: data.isPublished, publishedAt: data.publishedAt }));
    return data;
  }, [token, portfolio]);

  const publish = useCallback(async () => {
    if (!token) throw new Error('Not authenticated');
    // Ensure latest draft is saved
    await saveToCloud();
    const data = await apiRequest('/api/portfolio/publish', { method: 'POST', token });
    setCloud((c) => ({ ...c, isPublished: true, publishedAt: data.publishedAt }));
    return data;
  }, [token, saveToCloud]);

  return { portfolio, setPortfolio, cloud, saveToCloud, publish };
}

