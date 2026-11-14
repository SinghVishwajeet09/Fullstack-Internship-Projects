import { useState, FormEvent } from 'react';
import { X, FolderKanban } from 'lucide-react';
import api from '../services/api';
import { Workspace } from '../types';

interface Props {
  workspaces: Workspace[];
  onClose: () => void;
  onCreated: () => void;
}

export default function CreateProjectModal({ workspaces, onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [workspaceId, setWorkspaceId] = useState(workspaces[0]?.id || '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleNameChange(value: string) {
    setName(value);
    const autoKey = value
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 5);
    setKey(autoKey);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/projects', { name, key, description, workspaceId });
      onCreated();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 540 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FolderKanban size={16} color="var(--accent)" />
            <h2 style={{ fontSize: '1.05rem', margin: 0 }}>Create Project</h2>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Project Name</label>
              <input
                className="form-control"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Mobile iOS & Android"
                required
              />
            </div>

            <div className="form-group">
              <label>Project Key (Uppercase prefix for tasks)</label>
              <input
                className="form-control"
                style={{ fontFamily: 'monospace', fontWeight: 600 }}
                value={key}
                onChange={(e) => setKey(e.target.value.toUpperCase())}
                placeholder="MOB"
                required
                maxLength={10}
                pattern="^[A-Z]+$"
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                className="form-control"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Purpose and goals of this project..."
              />
            </div>

            {workspaces.length > 1 && (
              <div className="form-group">
                <label>Target Workspace</label>
                <select
                  className="form-control"
                  value={workspaceId}
                  onChange={(e) => setWorkspaceId(e.target.value)}
                >
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>
                      {ws.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div
                style={{
                  marginTop: '0.75rem',
                  padding: '0.5rem 0.75rem',
                  background: 'var(--danger-bg)',
                  border: '1px solid var(--danger)',
                  color: '#f87171',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8125rem',
                }}
              >
                {error}
              </div>
            )}
          </div>

          <div
            style={{
              padding: '0.85rem 1.5rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-elevated)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.65rem',
            }}
          >
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
