import { useState, useEffect, FormEvent } from 'react';
import {
  Webhook,
  Plus,
  Trash2,
  Send,
  History,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';

interface WebhookItem {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  createdAt: string;
}

interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  user?: {
    fullName: string;
    email: string;
  };
}

const AVAILABLE_EVENTS = [
  'issue.created',
  'issue.updated',
  'issue.moved',
  'issue.deleted',
  'sprint.created',
  'sprint.updated',
];

export default function Settings() {
  const { role, tenant } = useAuthStore();
  const isAdmin = role === 'OWNER' || role === 'ADMIN';

  const [activeTab, setActiveTab] = useState<'webhooks' | 'audit'>('webhooks');
  const [webhooks, setWebhooks] = useState<WebhookItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Create webhook form
  const [url, setUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(['issue.created', 'issue.moved']);
  const [creating, setCreating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [whRes, auditRes] = await Promise.all([
        api.get('/webhooks'),
        api.get('/audit-logs/recent?limit=30'),
      ]);
      setWebhooks(whRes.data.data || []);
      setAuditLogs(auditRes.data.data || []);
    } catch (err) {
      console.error('Failed to load settings data:', err);
    } finally {
      setLoading(false);
    }
  }

  function toggleEvent(ev: string) {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
    );
  }

  async function handleCreateWebhook(e: FormEvent) {
    e.preventDefault();
    if (!url.trim() || selectedEvents.length === 0) return;

    setCreating(true);
    setStatusMsg(null);
    try {
      await api.post('/webhooks', { url: url.trim(), events: selectedEvents });
      setUrl('');
      setStatusMsg({ type: 'success', text: 'Webhook endpoint registered with HMAC-SHA256 signing.' });
      await loadData();
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create webhook',
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleTestWebhook(id: string) {
    setStatusMsg(null);
    try {
      const res = await api.post(`/webhooks/${id}/test`);
      const delivery = res.data.data;
      setStatusMsg({
        type: delivery?.delivered ? 'success' : 'error',
        text: delivery?.delivered
          ? `Test ping delivered (HTTP ${delivery.statusCode})`
          : `Test ping queued/attempted (${delivery?.error || 'Target endpoint unreachable'})`,
      });
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to test webhook',
      });
    }
  }

  async function handleDeleteWebhook(id: string) {
    setStatusMsg(null);
    try {
      await api.delete(`/webhooks/${id}`);
      setWebhooks((prev) => prev.filter((w) => w.id !== id));
      setStatusMsg({ type: 'success', text: 'Webhook removed.' });
    } catch (err: any) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete webhook',
      });
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.35rem', margin: 0 }}>Webhooks & Audit Trail</h1>
          <p className="text-muted text-xs" style={{ marginTop: '0.2rem' }}>
            Configure real-time event integrations and inspect compliance logs for {tenant?.name}.
          </p>
        </div>
      </div>

      <div className="view-tabs">
        <button
          className={`view-tab-btn ${activeTab === 'webhooks' ? 'active' : ''}`}
          onClick={() => setActiveTab('webhooks')}
        >
          <Webhook size={15} />
          <span>Outgoing Webhooks ({webhooks.length})</span>
        </button>

        <button
          className={`view-tab-btn ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <History size={15} />
          <span>Organization Audit Log ({auditLogs.length})</span>
        </button>
      </div>

      <div className="page-body" style={{ maxWidth: '960px' }}>
        {statusMsg && (
          <div
            style={{
              background: statusMsg.type === 'success' ? 'var(--success-bg)' : 'var(--danger-bg)',
              border: `1px solid ${statusMsg.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
              color: statusMsg.type === 'success' ? '#34d399' : '#f87171',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.845rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            {statusMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {activeTab === 'webhooks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {!isAdmin && (
              <div
                style={{
                  background: 'var(--warning-bg)',
                  border: '1px solid rgba(245, 158, 11, 0.35)',
                  color: '#fbbf24',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <ShieldAlert size={16} />
                <span>
                  Your role is <strong>{role}</strong>. Only <strong>OWNER</strong> or <strong>ADMIN</strong> can register or delete webhooks.
                </span>
              </div>
            )}

            {isAdmin && (
              <form
                onSubmit={handleCreateWebhook}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.35rem',
                }}
              >
                <h2 style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>Register Webhook Endpoint</h2>
                <p className="text-muted text-xs" style={{ marginBottom: '1rem' }}>
                  Payloads are signed with <code>X-TaskFlow-Signature</code> (HMAC-SHA256) and dispatched via the background worker queue.
                </p>

                <div className="form-group">
                  <label>Payload URL</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://example.com/hooks/taskflow"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Subscribed Events</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
                    {AVAILABLE_EVENTS.map((ev) => {
                      const active = selectedEvents.includes(ev);
                      return (
                        <button
                          key={ev}
                          type="button"
                          className={`filter-pill ${active ? 'active' : ''}`}
                          onClick={() => toggleEvent(ev)}
                        >
                          {ev}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-sm" disabled={creating || selectedEvents.length === 0}>
                  <Plus size={14} />
                  <span>{creating ? 'Registering...' : 'Add Webhook'}</span>
                </button>
              </form>
            )}

            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
              }}
            >
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '0.95rem', margin: 0 }}>Configured Endpoints</h3>
              </div>

              {webhooks.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.845rem' }}>
                  No webhooks configured yet. Add an endpoint above to receive real-time event notifications.
                </div>
              ) : (
                webhooks.map((wh, idx) => (
                  <div
                    key={wh.id}
                    style={{
                      padding: '1rem 1.25rem',
                      borderBottom: idx < webhooks.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, fontFamily: 'monospace' }} className="truncate">
                        {wh.url}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.45rem' }}>
                        {wh.events.map((ev) => (
                          <span
                            key={ev}
                            style={{
                              fontSize: '0.6875rem',
                              background: 'var(--bg-elevated)',
                              color: 'var(--text-secondary)',
                              padding: '0.1rem 0.45rem',
                              borderRadius: '4px',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    </div>

                    {isAdmin && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleTestWebhook(wh.id)}
                        >
                          <Send size={13} />
                          <span>Test Ping</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeleteWebhook(wh.id)}
                          title="Delete Webhook"
                        >
                          <Trash2 size={14} color="var(--danger)" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '0.95rem', margin: 0 }}>Tenant Activity & Compliance Log</h3>
            </div>

            {auditLogs.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.845rem' }}>
                No audit events recorded yet. Create or move an issue to generate audit entries.
              </div>
            ) : (
              auditLogs.map((log, idx) => (
                <div
                  key={log.id}
                  style={{
                    padding: '0.85rem 1.25rem',
                    borderBottom: idx < auditLogs.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="activity-dot" style={{ marginTop: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.845rem' }}>
                        <strong>{log.user?.fullName || 'System'}</strong>{' '}
                        <span className="text-muted">performed</span>{' '}
                        <code style={{ color: '#60a5fa', fontSize: '0.785rem' }}>{log.action}</code>{' '}
                        <span className="text-muted">on {log.entityType}</span>
                      </div>
                      <div className="text-muted text-xs">
                        Entity ID: {log.entityId.slice(0, 8)}...
                      </div>
                    </div>
                  </div>
                  <span className="text-muted text-xs" style={{ flexShrink: 0 }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
}
