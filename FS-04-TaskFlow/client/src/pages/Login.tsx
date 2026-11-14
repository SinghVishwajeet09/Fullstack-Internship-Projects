import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Layers, ArrowRight, Sparkles } from 'lucide-react';
import api from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, tenant, role, accessToken } = res.data.data;
      setAuth(user, tenant, role, accessToken);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword('password123');
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(30, 58, 138, 0.25) 0%, var(--bg-canvas) 70%)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-lg)',
          padding: '2.25rem',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            <Layers size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', margin: 0 }}>TaskFlow</h1>
            <p className="text-muted text-xs">Multi-Tenant Project Platform</p>
          </div>
        </div>

        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>Sign in to your organization</h2>
        <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>
          Access your isolated boards, sprints, and workflow analytics.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Work Email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.65rem', fontSize: '0.875rem' }}
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace'}
            <ArrowRight size={15} />
          </button>

          {error && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.65rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger)',
                color: '#f87171',
                fontSize: '0.8125rem',
                textAlign: 'center',
              }}
            >
              {error}
            </div>
          )}
        </form>

        {/* Demo Fast-Login Pills */}
        <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Sparkles size={13} color="#60a5fa" /> Quick Demo Accounts (Click to Fill):
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('alice@acme.com')}
              style={{ justifyContent: 'space-between', padding: '0.45rem 0.75rem' }}
            >
              <span><strong>Alice</strong> · Acme Corp (Owner / Pro)</span>
              <span className="text-muted text-xs">alice@acme.com</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('bob@acme.com')}
              style={{ justifyContent: 'space-between', padding: '0.45rem 0.75rem' }}
            >
              <span><strong>Bob</strong> · Acme Corp (Admin)</span>
              <span className="text-muted text-xs">bob@acme.com</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('carol@acme.com')}
              style={{ justifyContent: 'space-between', padding: '0.45rem 0.75rem' }}
            >
              <span><strong>Carol</strong> · Acme Corp (Member / Dev)</span>
              <span className="text-muted text-xs">carol@acme.com</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemo('dave@startup.io')}
              style={{ justifyContent: 'space-between', padding: '0.45rem 0.75rem' }}
            >
              <span><strong>Dave</strong> · Startup Inc (Owner · Free Tier)</span>
              <span className="text-muted text-xs">dave@startup.io</span>
            </button>
          </div>
        </div>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          Need a new company workspace? <Link to="/register" style={{ fontWeight: 600 }}>Create an organization</Link>
        </p>
      </div>
    </div>
  );
}
