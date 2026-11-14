import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Columns3, Clock, ArrowRight } from 'lucide-react';
import api from '../services/api';
import { Project, Board, Sprint } from '../types';

export default function ProjectView() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;

    async function load() {
      try {
        const [projRes, boardRes, sprintRes] = await Promise.all([
          api.get(`/projects/${projectId}`),
          api.get(`/boards/project/${projectId}`),
          api.get(`/sprints/project/${projectId}`),
        ]);
        setProject(projRes.data.data);
        setBoards(boardRes.data.data);
        setSprints(sprintRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [projectId]);

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-body">
        <p>Project not found.</p>
        <Link to="/">Back to dashboard</Link>
      </div>
    );
  }

  const defaultBoard = boards[0];

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
              <span
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: 'rgba(59, 130, 246, 0.15)',
                  color: '#60a5fa',
                  padding: '0.1rem 0.45rem',
                  borderRadius: '4px',
                }}
              >
                {project.key}
              </span>
              <h1 style={{ fontSize: '1.25rem', margin: 0 }}>{project.name}</h1>
            </div>
            <p className="text-muted text-xs">
              {project.description || 'Customer-facing product development workspace.'}
            </p>
          </div>
        </div>

        {defaultBoard && (
          <Link
            to={`/projects/${projectId}/board/${defaultBoard.id}`}
            className="btn btn-primary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <Columns3 size={14} />
            <span>Open Kanban Board</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="page-body" style={{ maxWidth: '1000px' }}>
        {/* Boards Section */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.05rem' }}>Kanban Boards</h2>
              <p className="text-muted text-xs">Visual workflows and columns for this project.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
            {boards.map((board) => (
              <Link
                key={board.id}
                to={`/projects/${projectId}/board/${board.id}`}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                  textDecoration: 'none',
                  color: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Columns3 size={18} color="var(--accent)" />
                  <h3 style={{ fontSize: '0.95rem', margin: 0 }}>{board.name}</h3>
                </div>

                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {board.columns.map((col) => (
                    <span
                      key={col.id}
                      style={{
                        fontSize: '0.6875rem',
                        background: 'var(--bg-elevated)',
                        color: 'var(--text-secondary)',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        borderLeft: `2px solid ${col.color || '#3b82f6'}`,
                      }}
                    >
                      {col.name} ({col.issues.length})
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <span className="text-muted text-xs">
                    {board.columns.reduce((sum, col) => sum + col.issues.length, 0)} total tasks
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    View Board <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Sprints Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.05rem' }}>Sprints & Iterations</h2>
              <p className="text-muted text-xs">Agile sprint cycles and timeboxed delivery.</p>
            </div>
          </div>

          {sprints.length === 0 ? (
            <p className="text-muted text-sm">No sprints scheduled yet.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
              {sprints.map((sprint) => (
                <div
                  key={sprint.id}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h3 style={{ fontSize: '0.95rem', margin: 0 }}>{sprint.name}</h3>
                    <span
                      style={{
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        background:
                          sprint.status === 'ACTIVE'
                            ? 'var(--success-bg)'
                            : sprint.status === 'COMPLETED'
                            ? 'var(--bg-elevated)'
                            : 'var(--warning-bg)',
                        color:
                          sprint.status === 'ACTIVE'
                            ? '#34d399'
                            : sprint.status === 'COMPLETED'
                            ? 'var(--text-muted)'
                            : '#fbbf24',
                      }}
                    >
                      {sprint.status}
                    </span>
                  </div>

                  {sprint.goal && (
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                      {sprint.goal}
                    </p>
                  )}

                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Clock size={13} />
                    <span>
                      {sprint.startDate ? new Date(sprint.startDate).toLocaleDateString() : 'TBD'} –{' '}
                      {sprint.endDate ? new Date(sprint.endDate).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
