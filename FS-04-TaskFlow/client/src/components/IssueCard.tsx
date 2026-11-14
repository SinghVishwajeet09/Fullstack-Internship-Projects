import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  MessageSquare,
  Paperclip,
  CheckSquare,
  Bug,
  Bookmark,
  Zap,
} from 'lucide-react';
import { Issue } from '../types';

interface Props {
  issue: Issue;
  isDragOverlay?: boolean;
  onClick?: () => void;
}

export default function IssueCard({ issue, isDragOverlay, onClick }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: issue.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const initials = issue.assignee?.fullName
    ? issue.assignee.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '';

  function renderTypeIcon(type: string) {
    switch (type) {
      case 'BUG':
        return <Bug size={13} color="#f87171" />;
      case 'STORY':
        return <Bookmark size={13} color="#34d399" />;
      case 'EPIC':
        return <Zap size={13} color="#c084fc" />;
      default:
        return <CheckSquare size={13} color="#60a5fa" />;
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={isDragOverlay ? undefined : style}
      className={`issue-card ${isDragging ? 'dragging' : ''}`}
      onClick={(e) => {
        if (!isDragging && onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      {...attributes}
      {...listeners}
    >
      <div className="issue-card-top">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {renderTypeIcon(issue.type)}
          <span className="issue-key">TASK-{issue.id.slice(0, 4).toUpperCase()}</span>
        </div>

        <span className={`priority-pill priority-${issue.priority}`}>
          {issue.priority}
        </span>
      </div>

      <div className="issue-card-title">{issue.title}</div>

      <div className="issue-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {issue.storyPoints !== undefined && issue.storyPoints !== null && (
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                background: 'var(--bg-elevated)',
                padding: '0.1rem 0.4rem',
                borderRadius: '4px',
              }}
            >
              {issue.storyPoints} pts
            </span>
          )}

          {issue._count && issue._count.comments > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
              <MessageSquare size={12} /> {issue._count.comments}
            </span>
          )}

          {issue._count && issue._count.attachments > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
              <Paperclip size={12} /> {issue._count.attachments}
            </span>
          )}
        </div>

        {issue.assignee ? (
          <div
            className="user-avatar-circle"
            style={{ width: 22, height: 22, fontSize: '0.625rem', background: '#3b82f6' }}
            title={issue.assignee.fullName}
          >
            {initials}
          </div>
        ) : (
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              border: '1px dashed var(--border-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.625rem',
              color: 'var(--text-muted)',
            }}
            title="Unassigned"
          >
            -
          </div>
        )}
      </div>
    </div>
  );
}
