import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TopNav } from '../components/TopNav';
import { usePortfolio } from '../hooks/usePortfolio';
import { MinimalLayout } from '../layouts/MinimalLayout';
import { ModernLayout } from '../layouts/ModernLayout';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useMemo, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

function ThemeToggle({ value, onChange }) {
  return (
    <div className="themeToggle" role="group" aria-label="Theme">
      <button
        type="button"
        className={value === 'modern' ? 'segBtn active' : 'segBtn'}
        onClick={() => onChange('modern')}
      >
        Modern
      </button>
      <button
        type="button"
        className={value === 'minimal' ? 'segBtn active' : 'segBtn'}
        onClick={() => onChange('minimal')}
      >
        Minimal
      </button>
    </div>
  );
}

export function PortfolioPage() {
  const { logout, user } = useAuth();
  const { portfolio, setPortfolio } = usePortfolio();
  const exportRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);

  const body = useMemo(
    () =>
      portfolio.theme === 'minimal' ? (
        <MinimalLayout portfolio={portfolio} />
      ) : (
        <ModernLayout portfolio={portfolio} />
      ),
    [portfolio]
  );

  async function downloadPdf() {
    const el = exportRef.current;
    if (!el || isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(el, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: el.scrollWidth,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeName = (portfolio.name || 'portfolio').replace(/[^\w-]+/g, '_');
      pdf.save(`${safeName}.pdf`);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="appShell">
      <TopNav
        rightSlot={
          <div className="inlineRow">
            <ThemeToggle
              value={portfolio.theme}
              onChange={(theme) => setPortfolio((prev) => ({ ...prev, theme }))}
            />
            <button className="btn btnPrimary" type="button" onClick={downloadPdf} disabled={isExporting}>
              {isExporting ? 'Exporting…' : 'Download PDF'}
            </button>
            {user?.username ? (
              <a className="btn btnGhost" href={`/${user.username}`} target="_blank" rel="noreferrer">
                Public Link
              </a>
            ) : null}
            <Link className="btn btnGhost" to="/">
              Edit
            </Link>
            <button className="btn btnGhost" type="button" onClick={logout}>
              Logout
            </button>
          </div>
        }
      />

      {portfolio.projects.length === 0 ? (
        <main className="container">
          <motion.div
            className="card emptyBig"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="emptyTitle">Your portfolio is empty</div>
            <div className="muted">
              Add at least one project in the builder to generate your portfolio instantly.
            </div>
            <div className="inlineRow">
              <Link className="btn btnPrimary" to="/">
                Go to Builder
              </Link>
            </div>
          </motion.div>
        </main>
      ) : (
        <div ref={exportRef}>{body}</div>
      )}
    </div>
  );
}

