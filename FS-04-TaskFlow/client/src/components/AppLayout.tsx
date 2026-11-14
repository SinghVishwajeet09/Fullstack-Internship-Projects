import { ReactNode, useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  LayoutDashboard,
  FolderKanban,
  CreditCard,
  LogOut,
  Plus,
  ChevronRight,
  Shield,
  ChevronDown,
  Webhook,
} from 'lucide-react';
import api from '../services/api';
import CreateIssueModal from './CreateIssueModal';
import { Project } from '../types';

interface Props {
  children: ReactNode;
}

export default function AppLayout({ children }: Props) {
  const { user, tenant, role, setAuth, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [showGlobalCreate, setShowGlobalCreate] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isSwitchingPersona, setIsSwitchingPersona] = useState(false);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await api.get('/projects');
        setProjects(res.data.data || []);
      } catch {
        // ignore
      }
    }
    fetchProjects();
  }, [tenant?.id]);

  async function handleLogout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    logout();
    navigate('/login');
  }

  // Fast persona switch for testing
  async function handlePersonaSwitch(demoEmail: string) {
    if (demoEmail === user?.email || isSwitchingPersona) return;
    setIsSwitchingPersona(true);
    try {
      const res = await api.post('/auth/login', {
        email: demoEmail,
        password: 'password123',
      });
      const { user: newUser, tenant: newTenant, role: newRole, accessToken } = res.data.data;
      setAuth(newUser, newTenant, newRole, accessToken);
      navigate('/');
      window.location.reload();
    } catch (err) {
      console.error('Failed to switch persona:', err);
    } finally {
      setIsSwitchingPersona(false);
    }
  }

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'U';

  const orgInitial = tenant?.name ? tenant.name[0].toUpperCase() : 'T';

  // Breadcrumbs determination
  const pathParts = location.pathname.split('/').filter(Boolean);
  let breadcrumbTitle = 'Dashboard';
  if (pathParts[0] === 'projects') {
    breadcrumbTitle = pathParts[2] === 'board' ? 'Kanban Board' : 'Project Workspace';
  } else if (pathParts[0] === 'billing') {
    breadcrumbTitle = 'Subscription & Usage Quotas';
  } else if (pathParts[0] === 'settings') {
    breadcrumbTitle = 'Webhooks & Audit Trail';
  }

  const firstProject = projects[0];

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="org-pill">
            <div className="org-avatar">{orgInitial}</div>
            <div className="org-details">
              <div className="org-name" title={tenant?.name}>
                {tenant?.name || 'Workspace'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.15rem' }}>
                <span className="org-plan-badge">{tenant?.plan || 'PRO'}</span>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                  {role || 'MEMBER'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">
            <span>Workspace</span>
          </div>

          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={16} />
            <span>Overview</span>
          </NavLink>

          <div className="sidebar-section-title" style={{ marginTop: '0.5rem' }}>
            <span>Active Projects ({projects.length})</span>
          </div>

          {projects.map((proj) => {
            const isCurrentProject = location.pathname.includes(`/projects/${proj.id}`);
            return (
              <div key={proj.id} style={{ display: 'flex', flexDirection: 'column' }}>
                <NavLink
                  to={`/projects/${proj.id}`}
                  className={`nav-link ${isCurrentProject ? 'active' : ''}`}
                >
                  <FolderKanban size={15} color={isCurrentProject ? '#60a5fa' : 'var(--text-muted)'} />
                  <span className="truncate" style={{ flex: 1 }}>{proj.name}</span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '0.625rem',
                      fontWeight: 700,
                      color: isCurrentProject ? '#60a5fa' : 'var(--text-muted)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      padding: '0.1rem 0.35rem',
                      borderRadius: '3px',
                    }}
                  >
                    {proj.key}
                  </span>
                </NavLink>

                {/* Sublinks if viewing this project */}
                {isCurrentProject && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', marginBottom: '0.35rem' }}>
                    <NavLink
                      to={`/projects/${proj.id}`}
                      end
                      className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
                    >
                      <span>• Project Overview</span>
                    </NavLink>
                    {proj.boards && proj.boards[0] && (
                      <NavLink
                        to={`/projects/${proj.id}/board/${proj.boards[0].id}`}
                        className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
                      >
                        <span>• Kanban Board</span>
                      </NavLink>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="sidebar-section-title" style={{ marginTop: '0.75rem' }}>
            <span>Administration</span>
          </div>

          <NavLink
            to="/billing"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <CreditCard size={16} />
            <span>Billing & Quotas</span>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <Webhook size={16} />
            <span>Webhooks & Audit</span>
          </NavLink>

          {/* Multi-Tenant Scoping Indicator */}
          <div style={{ marginTop: 'auto', padding: '0.75rem 0.5rem' }}>
            <div
              style={{
                background: 'rgba(59, 130, 246, 0.06)',
                border: '1px solid rgba(59, 130, 246, 0.18)',
                borderRadius: '8px',
                padding: '0.65rem',
                fontSize: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#60a5fa', fontWeight: 600, marginBottom: '0.2rem' }}>
                <Shield size={13} />
                <span>Tenant Isolation</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', lineHeight: 1.3 }}>
                Scoped by <code>tenant_id</code>: {tenant?.id ? `${tenant.id.slice(0, 8)}...` : 'Active'}
              </p>
            </div>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar-circle">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }} className="truncate">
                {user?.fullName}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }} className="truncate">
                {user?.email}
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Sign Out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="main-wrapper">
        <header className="top-nav">
          <div className="breadcrumbs">
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{tenant?.name}</span>
            <ChevronRight size={13} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{breadcrumbTitle}</span>
          </div>

          <div className="top-nav-actions">
            {/* Quick Demo Persona Switcher */}
            <div className="persona-switcher" title="Switch user persona to test RBAC and Tenant Isolation">
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Role Switcher:</span>
              <select
                value={user?.email}
                onChange={(e) => handlePersonaSwitch(e.target.value)}
                disabled={isSwitchingPersona}
              >
                <option value="alice@acme.com">Alice (Acme Owner · Pro)</option>
                <option value="bob@acme.com">Bob (Acme Admin)</option>
                <option value="carol@acme.com">Carol (Acme Member)</option>
                <option value="dave@startup.io">Dave (Startup Inc · Free)</option>
              </select>
              <ChevronDown size={11} color="var(--text-muted)" />
            </div>

            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowGlobalCreate(true)}
              style={{ gap: '0.35rem' }}
            >
              <Plus size={14} />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main>{children}</main>
      </div>

      {showGlobalCreate && firstProject && (
        <CreateIssueModal
          projectId={firstProject.id}
          onClose={() => setShowGlobalCreate(false)}
          onCreated={() => {
            setShowGlobalCreate(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}
