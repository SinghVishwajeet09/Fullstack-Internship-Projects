import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  ArrowLeft,
  Plus,
  Search,
  Columns3,
  ListTodo,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { Board, Issue, BoardColumn, Sprint } from '../types';
import KanbanColumn from '../components/KanbanColumn';
import IssueCard from '../components/IssueCard';
import CreateIssueModal from '../components/CreateIssueModal';
import IssueDetailModal from '../components/IssueDetailModal';

export default function BoardView() {
  const { projectId, boardId } = useParams<{ projectId: string; boardId: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'board' | 'backlog' | 'analytics'>('board');
  const [board, setBoard] = useState<Board | null>(null);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [loading, setLoading] = useState(true);

  // Drag state
  const [activeIssue, setActiveIssue] = useState<Issue | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [showCreateIssue, setShowCreateIssue] = useState(false);
  const [createColumnId, setCreateColumnId] = useState<string | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');

  // Sprint Creation & Report Job
  const [showCreateSprint, setShowCreateSprint] = useState(false);
  const [sprintName, setSprintName] = useState('');
  const [sprintGoal, setSprintGoal] = useState('');
  const [creatingSprint, setCreatingSprint] = useState(false);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const loadBoardAndSprints = useCallback(async () => {
    if (!boardId || !projectId) return;
    try {
      const [boardRes, sprintRes] = await Promise.all([
        api.get(`/boards/${boardId}`),
        api.get(`/sprints/project/${projectId}`),
      ]);
      setBoard(boardRes.data.data);
      setSprints(sprintRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [boardId, projectId]);

  useEffect(() => {
    loadBoardAndSprints();
  }, [loadBoardAndSprints]);

  // Filter issues based on search and priority
  const filteredBoard = useMemo(() => {
    if (!board) return null;
    return {
      ...board,
      columns: board.columns.map((col) => ({
        ...col,
        issues: col.issues.filter((issue) => {
          const matchesSearch =
            searchQuery === '' ||
            issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            issue.description?.toLowerCase().includes(searchQuery.toLowerCase());

          const matchesPriority =
            selectedPriority === 'ALL' || issue.priority === selectedPriority;

          return matchesSearch && matchesPriority;
        }),
      })),
    };
  }, [board, searchQuery, selectedPriority]);

  function findColumnByIssueId(issueId: string): BoardColumn | undefined {
    if (!board) return undefined;
    return board.columns.find((col) =>
      col.issues.some((issue) => issue.id === issueId)
    );
  }

  function handleDragStart(event: DragStartEvent) {
    setErrorMessage(null);
    const col = findColumnByIssueId(event.active.id as string);
    if (col) {
      const issue = col.issues.find((i) => i.id === event.active.id);
      if (issue) setActiveIssue(issue);
    }
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over || !board) return;

    const activeCol = findColumnByIssueId(active.id as string);
    let overCol = findColumnByIssueId(over.id as string);

    if (!overCol) {
      overCol = board.columns.find((col) => col.id === over.id);
    }

    if (!activeCol || !overCol || activeCol.id === overCol.id) return;

    setBoard((prev) => {
      if (!prev) return prev;

      const newColumns = prev.columns.map((col) => ({
        ...col,
        issues: [...col.issues],
      }));

      const sourceCol = newColumns.find((c) => c.id === activeCol.id)!;
      const destCol = newColumns.find((c) => c.id === overCol!.id)!;

      const issueIndex = sourceCol.issues.findIndex((i) => i.id === active.id);
      const [movedIssue] = sourceCol.issues.splice(issueIndex, 1);

      const overIndex = destCol.issues.findIndex((i) => i.id === over.id);
      if (overIndex >= 0) {
        destCol.issues.splice(overIndex, 0, movedIssue);
      } else {
        destCol.issues.push(movedIssue);
      }

      return { ...prev, columns: newColumns };
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveIssue(null);

    if (!over || !board) return;

    let targetCol = findColumnByIssueId(active.id as string);
    if (!targetCol) {
      targetCol = board.columns.find((c) => c.id === over.id);
    }

    if (!targetCol) return;

    const position = targetCol.issues.findIndex((i) => i.id === active.id);

    try {
      await api.patch(`/issues/${active.id}/move`, {
        columnId: targetCol.id,
        position: Math.max(0, position),
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Move failed due to workflow constraints';
      setErrorMessage(msg);
      loadBoardAndSprints();
    }
  }

  function handleCreateIssue(columnId?: string) {
    setCreateColumnId(columnId);
    setShowCreateIssue(true);
  }

  async function handleCreateSprint(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId || !sprintName.trim()) return;
    setCreatingSprint(true);
    setErrorMessage(null);
    try {
      await api.post('/sprints', {
        name: sprintName.trim(),
        goal: sprintGoal.trim() || undefined,
        projectId,
      });
      setSprintName('');
      setSprintGoal('');
      setShowCreateSprint(false);
      await loadBoardAndSprints();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to create sprint');
    } finally {
      setCreatingSprint(false);
    }
  }

  async function handleUpdateSprintStatus(sprintId: string, status: 'ACTIVE' | 'COMPLETED') {
    setErrorMessage(null);
    try {
      await api.patch(`/sprints/${sprintId}`, { status });
      await loadBoardAndSprints();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to update sprint status');
    }
  }

  async function handleGenerateReport() {
    if (!projectId) return;
    setReportNotice(null);
    try {
      const res = await api.post(`/reports/project/${projectId}/generate`);
      setReportNotice(res.data.data?.message || 'Background report job queued successfully.');
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Failed to queue report job');
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
      </div>
    );
  }

  if (!board) {
    return <div className="page-body">Board not found.</div>;
  }

  // Calculate metrics
  const allIssues = board.columns.flatMap((c) => c.issues);
  const completedIssues =
    board.columns.find((c) => c.name.toLowerCase() === 'done')?.issues || [];
  const totalPoints = allIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const completedPoints = completedIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const completionRate =
    allIssues.length > 0
      ? Math.round((completedIssues.length / allIssues.length) * 100)
      : 0;

  return (
    <>
      {/* Top Header */}
      <div className="page-header">
        <div className="flex items-center gap-3">
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate(`/projects/${projectId}`)}
            title="Back to Project Overview"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.25rem' }}>{board.name}</h1>
            <p className="text-muted text-xs">
              {allIssues.length} total tasks · {completedIssues.length} completed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="btn btn-primary btn-sm" onClick={() => handleCreateIssue()}>
            <Plus size={14} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="view-tabs">
        <button
          className={`view-tab-btn ${activeTab === 'board' ? 'active' : ''}`}
          onClick={() => setActiveTab('board')}
        >
          <Columns3 size={15} />
          <span>Kanban Board</span>
        </button>

        <button
          className={`view-tab-btn ${activeTab === 'backlog' ? 'active' : ''}`}
          onClick={() => setActiveTab('backlog')}
        >
          <ListTodo size={15} />
          <span>Backlog & Sprints ({sprints.length})</span>
        </button>

        <button
          className={`view-tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <TrendingUp size={15} />
          <span>Sprint Analytics</span>
        </button>
      </div>

      {/* Error Alert Toast */}
      {errorMessage && (
        <div
          style={{
            background: 'var(--danger-bg)',
            border: '1px solid var(--danger)',
            color: '#f87171',
            padding: '0.75rem 1.5rem',
            margin: '0.75rem 2rem 0',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.845rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: '#f87171' }}
            onClick={() => setErrorMessage(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: KANBAN BOARD */}
      {activeTab === 'board' && (
        <div className="page-body">
          {/* Filters Toolbar */}
          <div className="toolbar">
            <div className="search-input-wrap">
              <Search size={14} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search board tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-pills">
              <span className="text-muted text-xs" style={{ marginRight: '0.25rem' }}>
                Priority:
              </span>
              {['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                <button
                  key={p}
                  className={`filter-pill ${selectedPriority === p ? 'active' : ''}`}
                  onClick={() => setSelectedPriority(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            <div className="board-container">
              {filteredBoard?.columns.map((column) => (
                <SortableContext
                  key={column.id}
                  items={column.issues.map((i) => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <KanbanColumn
                    column={column}
                    onAddIssue={() => handleCreateIssue(column.id)}
                    onIssueClick={(issueId) => setSelectedIssueId(issueId)}
                  />
                </SortableContext>
              ))}
            </div>

            <DragOverlay>
              {activeIssue ? <IssueCard issue={activeIssue} isDragOverlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}

      {/* TAB 2: BACKLOG & SPRINTS */}
      {activeTab === 'backlog' && (
        <div className="page-body">
          <div style={{ maxWidth: '960px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem' }}>Sprint Planning & Backlog</h2>
                <p className="text-muted text-sm">
                  Organize team issues into target sprints or keep them in the backlog for grooming.
                </p>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setShowCreateSprint(!showCreateSprint)}
              >
                <Plus size={14} />
                <span>{showCreateSprint ? 'Cancel' : 'Create Sprint'}</span>
              </button>
            </div>

            {showCreateSprint && (
              <form
                onSubmit={handleCreateSprint}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: '0.75rem', alignItems: 'end' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Sprint Name</label>
                    <input
                      className="form-control"
                      placeholder="e.g. Sprint 2 - Payments"
                      value={sprintName}
                      onChange={(e) => setSprintName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Sprint Goal (Optional)</label>
                    <input
                      className="form-control"
                      placeholder="Deliver Stripe webhooks and invoice export"
                      value={sprintGoal}
                      onChange={(e) => setSprintGoal(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={creatingSprint}>
                    {creatingSprint ? 'Creating...' : 'Save Sprint'}
                  </button>
                </div>
              </form>
            )}

            {sprints.map((sprint) => (
              <div
                key={sprint.id}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.25rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      style={{
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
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
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>{sprint.name}</h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span className="text-muted text-xs">
                      {sprint.startDate ? new Date(sprint.startDate).toLocaleDateString() : 'Unscheduled'} –{' '}
                      {sprint.endDate ? new Date(sprint.endDate).toLocaleDateString() : 'Unscheduled'}
                    </span>
                    {sprint.status === 'PLANNING' && (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleUpdateSprintStatus(sprint.id, 'ACTIVE')}
                      >
                        Start Sprint
                      </button>
                    )}
                    {sprint.status === 'ACTIVE' && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleUpdateSprintStatus(sprint.id, 'COMPLETED')}
                      >
                        Complete Sprint
                      </button>
                    )}
                  </div>
                </div>

                {sprint.goal && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    <strong>Goal:</strong> {sprint.goal}
                  </p>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {allIssues
                    .filter((i) => i.sprintId === sprint.id)
                    .map((issue) => (
                      <div
                        key={issue.id}
                        onClick={() => setSelectedIssueId(issue.id)}
                        style={{
                          background: 'var(--bg-card)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.65rem 0.85rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span className="issue-key">TASK-{issue.id.slice(0, 4).toUpperCase()}</span>
                          <span style={{ fontSize: '0.845rem', fontWeight: 500 }}>{issue.title}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span className={`priority-pill priority-${issue.priority}`}>
                            {issue.priority}
                          </span>
                          <span className="text-muted text-xs">
                            {issue.storyPoints || 0} pts
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SPRINT ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="page-body">
          <div style={{ maxWidth: '960px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>Sprint Health & Velocity</h2>
                <p className="text-muted text-sm">
                  Real-time sprint metrics, burn rate, and story point throughput.
                </p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleGenerateReport}>
                <TrendingUp size={14} />
                <span>Queue Async Report</span>
              </button>
            </div>

            {reportNotice && (
              <div
                style={{
                  background: 'var(--success-bg)',
                  border: '1px solid var(--success)',
                  color: '#34d399',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.845rem',
                  marginBottom: '1.25rem',
                }}
              >
                {reportNotice}
              </div>
            )}

            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-title">Completion Rate</span>
                <div className="kpi-value" style={{ color: '#34d399' }}>{completionRate}%</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  {completedIssues.length} of {allIssues.length} tasks finished
                </div>
              </div>

              <div className="kpi-card">
                <span className="kpi-title">Story Points Delivered</span>
                <div className="kpi-value" style={{ color: '#60a5fa' }}>
                  {completedPoints} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {totalPoints} pts</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  Velocity progress
                </div>
              </div>

              <div className="kpi-card">
                <span className="kpi-title">Defect Ratio</span>
                <div className="kpi-value" style={{ color: '#f87171' }}>
                  {allIssues.filter((i) => i.type === 'BUG').length} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Bugs</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  Active quality tracking
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
              }}
            >
              <h3 style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>Progress Breakdown</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {board.columns.map((col) => {
                  const pct =
                    allIssues.length > 0
                      ? Math.round((col.issues.length / allIssues.length) * 100)
                      : 0;
                  return (
                    <div key={col.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.3rem' }}>
                        <span style={{ fontWeight: 500 }}>{col.name}</span>
                        <span className="text-muted">
                          {col.issues.length} tasks ({pct}%)
                        </span>
                      </div>
                      <div className="progress-bar-bg">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${pct}%`, background: col.color || 'var(--accent)' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showCreateIssue && projectId && (
        <CreateIssueModal
          projectId={projectId}
          columnId={createColumnId}
          onClose={() => setShowCreateIssue(false)}
          onCreated={() => {
            setShowCreateIssue(false);
            loadBoardAndSprints();
          }}
        />
      )}

      {selectedIssueId && (
        <IssueDetailModal
          issueId={selectedIssueId}
          columns={board.columns}
          onClose={() => setSelectedIssueId(null)}
          onUpdated={() => {
            loadBoardAndSprints();
          }}
        />
      )}
    </>
  );
}
