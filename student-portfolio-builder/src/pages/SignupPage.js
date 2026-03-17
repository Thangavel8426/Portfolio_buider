import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TopNav } from '../components/TopNav';
import { useAuth } from '../auth/AuthContext';

export function SignupPage() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signup({ username, email, password });
      nav('/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Signup failed');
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
            <h2 className="cardTitle">Sign up</h2>
          </div>
          <form className="formStack" onSubmit={onSubmit}>
            <label className="field">
              <span className="label">Username (used in your public URL)</span>
              <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <label className="field">
              <span className="label">Email</span>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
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
              {busy ? 'Creating…' : 'Create account'}
            </button>
            <div className="muted small">
              Already have an account? <Link to="/login">Login</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

