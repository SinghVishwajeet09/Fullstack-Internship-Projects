import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { BoardColumn as BoardColumnType } from '../types';
import IssueCard from './IssueCard';

interface Props {
  column: BoardColumnType;
  onAddIssue: () => void;
  onIssueClick: (issueId: string) => void;
}

export default function KanbanColumn({ column, onAddIssue, onIssueClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      className="board-column"
      style={{
        borderColor: isOver ? 'var(--accent)' : 'var(--border-subtle)',
        transition: 'border-color 0.15s ease',
      }}
    >
      <div className="column-header">
        <div className="column-title">
          <span className="column-dot" style={{ background: column.color || 'var(--accent)' }} />
          <span>{column.name}</span>
          <span className="column-count">{column.issues.length}</span>
        </div>

        <button
          className="btn btn-ghost btn-sm"
          onClick={onAddIssue}
          title="Add task to column"
          style={{ padding: '0.25rem 0.4rem', height: '24px' }}
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="column-body" ref={setNodeRef}>
        {column.issues.length === 0 ? (
          <div
            style={{
              padding: '1.5rem 0.5rem',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.75rem',
              border: '1px dashed var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            No tasks here. Drop a card or click +
          </div>
        ) : (
          column.issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onClick={() => onIssueClick(issue.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
