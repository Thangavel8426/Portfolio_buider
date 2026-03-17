import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { useAuth } from '../auth/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login({ emailOrUsername, password });
      const to = loc.state?.from?.pathname || '/dashboard';
      nav(to, { replace: true });
    } catch (err) {
      setError(err?.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="appShell">
      <TopNav />
      <main className="container">
        <div className="card authCard">
          <div className="cardHeader">
            <h2 className="cardTitle">Login</h2>
          </div>
          <form className="formStack" onSubmit={onSubmit}>
            <label className="field">
              <span className="label">Email or username</span>
              <input className="input" value={emailOrUsername} onChange={(e) => setEmailOrUsername(e.target.value)} />
            </label>
            <label className="field">
              <span className="label">Password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error ? <div className="formError">{error}</div> : null}
            <button className="btn btnPrimary" type="submit" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <div className="muted small">
              No account? <Link to="/signup">Create one</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

