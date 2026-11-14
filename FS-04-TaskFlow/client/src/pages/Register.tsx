import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Layers, ArrowRight } from 'lucide-react';
import api from '../services/api';

export default function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    tenantName: '',
    tenantSlug: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (field === 'tenantName') {
      const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      setForm((prev) => ({ ...prev, tenantSlug: slug }));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/register', form);
      const { user, tenant, accessToken } = res.data.data;
      setAuth(user, tenant, 'OWNER', accessToken);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.5rem',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(30, 58, 138, 0.25) 0%, var(--bg-canvas) 70%)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-lg)',
          padding: '2.25rem',
          boxShadow: 'var(--shadow-modal)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem' }}>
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
            <p className="text-muted text-xs">Create Organization</p>
          </div>
        </div>

        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>Create your isolated workspace</h2>
        <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>
          Start collaborating on sprints and boards with row-level tenant security.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              className="form-control"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g. Alex Mercer"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Work Email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="alex@company.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password (Min 8 characters)</label>
            <input
              id="password"
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="••••••••••••"
              required
              minLength={8}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label htmlFor="tenantName">Company Name</label>
              <input
                id="tenantName"
                className="form-control"
                value={form.tenantName}
                onChange={(e) => updateField('tenantName', e.target.value)}
                placeholder="Apex Technologies"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tenantSlug">Workspace Slug</label>
              <input
                id="tenantSlug"
                className="form-control"
                value={form.tenantSlug}
                onChange={(e) => updateField('tenantSlug', e.target.value)}
                placeholder="apex-tech"
                required
                pattern="^[a-z0-9-]+$"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.65rem', fontSize: '0.875rem', marginTop: '0.5rem' }}
          >
            {loading ? 'Setting up workspace...' : 'Create Company Workspace'}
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

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
