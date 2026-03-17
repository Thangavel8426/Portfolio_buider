import { Link, useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { useAuth } from '../auth/AuthContext';

export function DashboardPage() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="appShell">
      <TopNav
        rightSlot={
          <div className="inlineRow">
            <button className="btn btnGhost" type="button" onClick={logout}>
              Logout
            </button>
          </div>
        }
      />

      <main className="container">
        <section className="hero">
          <div>
            <h1>Welcome{user?.username ? `, ${user.username}` : ''}</h1>
            <p className="muted">Choose what you want to do next.</p>
          </div>
        </section>

        <section className="grid2" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="card">
            <div className="cardHeader">
              <h2 className="cardTitle">Build a portfolio</h2>
            </div>
            <div className="formStack">
              <div className="muted">
                Start from your draft, pick a template, edit details, then publish to get your public link.
              </div>
              <button className="btn btnPrimary" type="button" onClick={() => nav('/themes')}>
                Choose theme & build
              </button>
            </div>
          </div>

          <div className="card">
            <div className="cardHeader">
              <h2 className="cardTitle">Your existing portfolio</h2>
            </div>
            <div className="formStack">
              <div className="muted">Open your saved builder data and preview/export your portfolio.</div>
              <Link className="btn btnPrimary" to="/portfolio">
                View / Export
              </Link>
              {user?.username ? (
                <a className="btn btnGhost" href={`/${user.username}`} target="_blank" rel="noreferrer">
                  Open public link
                </a>
              ) : null}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

