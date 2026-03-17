import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { usePortfolio } from '../hooks/usePortfolio';

const THEMES = [
  {
    id: 'modern',
    title: 'Modern',
    description: 'Section-based layout with navigation and project cards.',
  },
  {
    id: 'minimal',
    title: 'Minimal',
    description: 'Clean resume-style list focused on projects.',
  },
];

export function ThemeSelectPage() {
  const nav = useNavigate();
  const { portfolio, setPortfolio, saveToCloud } = usePortfolio();
  const [busy, setBusy] = useState(false);

  const current = portfolio.theme || 'modern';
  const selected = useMemo(() => THEMES.find((t) => t.id === current) || THEMES[0], [current]);

  async function choose(theme) {
    setPortfolio((p) => ({ ...p, theme }));
    setBusy(true);
    try {
      await saveToCloud();
    } catch {
      // still continue; local fallback exists
    } finally {
      setBusy(false);
      nav('/builder');
    }
  }

  return (
    <div className="appShell">
      <TopNav />
      <main className="container">
        <section className="hero">
          <div>
            <h1>Select a template</h1>
            <p className="muted">Pick one theme first — you can change it later.</p>
          </div>
          <div className="muted small">Selected: {selected.title}</div>
        </section>

        <section className="cardsGrid">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === current ? 'themeCard themeCardActive' : 'themeCard'}
              onClick={() => choose(t.id)}
              disabled={busy}
            >
              <div className="themeCardTitle">{t.title}</div>
              <div className="muted small">{t.description}</div>
              <div className="themePreview" aria-hidden="true">
                <div className="themePreviewTop" />
                <div className="themePreviewLines">
                  <div className="themePreviewLine" />
                  <div className="themePreviewLine" />
                  <div className="themePreviewLine short" />
                </div>
                <div className="themePreviewBlocks">
                  <div className="themePreviewBlock" />
                  <div className="themePreviewBlock" />
                </div>
              </div>
              <div className="btnRow">
                <span className="btn btnPrimary">{busy ? 'Saving…' : 'Use this theme'}</span>
              </div>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
}

