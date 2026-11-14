import { useState, useEffect, FormEvent } from 'react';
import {
  X,
  MessageSquare,
  Paperclip,
  History,
  Trash2,
  Download,
  Send,
  Upload,
  AlertCircle,
  Save,
} from 'lucide-react';
import api from '../services/api';
import { Issue, Comment, BoardColumn } from '../types';
import { useAuthStore } from '../store/authStore';

interface Props {
  issueId: string;
  columns: BoardColumn[];
  onClose: () => void;
  onUpdated: () => void;
}

interface AuditLogItem {
  id: string;
  action: string;
  createdAt: string;
  metadata?: any;
  user?: {
    fullName: string;
    email: string;
  };
}

interface AttachmentItem {
  id: string;
  filename: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

export default function IssueDetailModal({ issueId, columns, onClose, onUpdated }: Props) {
  const currentUser = useAuthStore((s) => s.user);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [activeTab, setActiveTab] = useState<'comments' | 'attachments' | 'activity'>('comments');
  const [loading, setLoading] = useState(true);

  // Edit fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [type, setType] = useState('TASK');
  const [columnId, setColumnId] = useState('');
  const [storyPoints, setStoryPoints] = useState<number | undefined>();
  const [assigneeId, setAssigneeId] = useState<string | null | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Comments
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [replyParentId, setReplyParentId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Attachments
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [uploading, setUploading] = useState(false);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  useEffect(() => {
    loadIssueDetails();
  }, [issueId]);

  async function loadIssueDetails() {
    setLoading(true);
    try {
      const [issueRes, commentsRes, attachmentsRes, auditRes] = await Promise.all([
        api.get(`/issues/${issueId}`),
        api.get(`/comments/issue/${issueId}`),
        api.get(`/attachments/issue/${issueId}`),
        api.get(`/audit-logs/ISSUE/${issueId}`),
      ]);

      const data: Issue = issueRes.data.data;
      setIssue(data);
      setTitle(data.title);
      setDescription(data.description || '');
      setPriority(data.priority);
      setType(data.type);
      setColumnId(data.columnId || '');
      setStoryPoints(data.storyPoints);
      setAssigneeId(data.assigneeId || null);

      setComments(commentsRes.data.data || []);
      setAttachments(attachmentsRes.data.data || []);
      setAuditLogs(auditRes.data.data || []);
    } catch (err: any) {
      console.error(err);
      setActionError('Failed to load issue details');
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveChanges() {
    setIsSaving(true);
    setActionError('');
    setSaveSuccess(false);

    try {
      await api.patch(`/issues/${issueId}`, {
        title,
        description: description || undefined,
        priority,
        type,
        columnId: columnId || undefined,
        assigneeId: assigneeId !== undefined ? assigneeId : undefined,
        storyPoints: storyPoints !== undefined ? Number(storyPoints) : null,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
      onUpdated();
      loadIssueDetails();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to update issue');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddComment(e: FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await api.post(`/comments/issue/${issueId}`, {
        body: commentText.trim(),
      });
      setCommentText('');
      const commentsRes = await api.get(`/comments/issue/${issueId}`);
      setComments(commentsRes.data.data);
      const auditRes = await api.get(`/audit-logs/ISSUE/${issueId}`);
      setAuditLogs(auditRes.data.data);
      onUpdated();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to post comment');
    }
  }

  async function handleAddReply(parentId: string) {
    if (!replyText.trim()) return;

    try {
      await api.post(`/comments/issue/${issueId}`, {
        body: replyText.trim(),
        parentId,
      });
      setReplyText('');
      setReplyParentId(null);
      const commentsRes = await api.get(`/comments/issue/${issueId}`);
      setComments(commentsRes.data.data);
      onUpdated();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to post reply');
    }
  }

  async function handleDeleteComment(commentId: string) {
    try {
      await api.delete(`/comments/${commentId}`);
      const commentsRes = await api.get(`/comments/issue/${issueId}`);
      setComments(commentsRes.data.data);
      onUpdated();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to delete comment');
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    setActionError('');

    try {
      await api.post(`/attachments/issue/${issueId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const attachmentsRes = await api.get(`/attachments/issue/${issueId}`);
      setAttachments(attachmentsRes.data.data);
      const auditRes = await api.get(`/audit-logs/ISSUE/${issueId}`);
      setAuditLogs(auditRes.data.data);
      onUpdated();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to upload attachment');
    } finally {
      setUploading(false);
    }
  }

  async function handleDownloadAttachment(att: AttachmentItem) {
    try {
      const res = await api.get(`/attachments/${att.id}/download`, {
        responseType: 'blob',
      });
      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', att.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to download attachment');
    }
  }

  async function handleDeleteAttachment(attachmentId: string) {
    try {
      await api.delete(`/attachments/${attachmentId}`);
      setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
      onUpdated();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to delete attachment');
    }
  }

  async function handleDeleteIssue() {
    if (!confirm('Are you sure you want to delete this issue permanently?')) return;
    try {
      await api.delete(`/issues/${issueId}`);
      onUpdated();
      onClose();
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to delete issue');
    }
  }

  function formatBytes(bytes: number) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500, padding: '3rem', textAlign: 'center' }}>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      </div>
    );
  }

  if (!issue) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#60a5fa',
                background: 'rgba(59, 130, 246, 0.15)',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
              }}
            >
              TASK-{issue.id.slice(0, 4).toUpperCase()}
            </span>
            <span className="text-muted text-xs">· Issue Overview</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn btn-ghost btn-sm" onClick={handleDeleteIssue} title="Delete Task">
              <Trash2 size={15} color="var(--danger)" />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={onClose}>
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Body Split */}
        <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1.75fr 1fr', gap: '1.5rem' }}>
          {/* Main Left Content */}
          <div>
            <div className="form-group">
              <label>Title</label>
              <input
                className="form-control"
                style={{ fontSize: '0.95rem', fontWeight: 600 }}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
              />
            </div>

            <div className="form-group">
              <label>Description & Acceptance Criteria</label>
              <textarea
                className="form-control"
                rows={4}
                style={{ resize: 'vertical', lineHeight: 1.5 }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add background context, steps, or acceptance criteria..."
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSaveChanges}
                disabled={isSaving}
              >
                <Save size={13} />
                <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>

              {saveSuccess && (
                <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>
                  ✓ Changes saved
                </span>
              )}
            </div>

            {actionError && (
              <div
                style={{
                  background: 'var(--danger-bg)',
                  border: '1px solid var(--danger)',
                  color: '#f87171',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8125rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                }}
              >
                <AlertCircle size={15} />
                <span>{actionError}</span>
              </div>
            )}

            {/* Tabs */}
            <div className="modal-tabs">
              <button
                className={`tab-btn ${activeTab === 'comments' ? 'active' : ''}`}
                onClick={() => setActiveTab('comments')}
              >
                <MessageSquare size={14} /> Discussion ({comments.length})
              </button>
              <button
                className={`tab-btn ${activeTab === 'attachments' ? 'active' : ''}`}
                onClick={() => setActiveTab('attachments')}
              >
                <Paperclip size={14} /> Files ({attachments.length})
              </button>
              <button
                className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
                onClick={() => setActiveTab('activity')}
              >
                <History size={14} /> Audit History ({auditLogs.length})
              </button>
            </div>

            {/* Comments Tab */}
            {activeTab === 'comments' && (
              <div>
                <form onSubmit={handleAddComment} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    className="form-control"
                    placeholder="Write a comment or update for the team..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                    <Send size={13} />
                  </button>
                </form>

                <div className="comments-stream">
                  {comments.length === 0 ? (
                    <p className="text-muted text-xs">No comments posted yet.</p>
                  ) : (
                    comments.map((c) => (
                      <div key={c.id} className="comment-bubble">
                        <div className="comment-header">
                          <span className="comment-author">{c.author.fullName}</span>
                          <span className="comment-time">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {currentUser?.id === c.author.id && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleDeleteComment(c.id)}
                              style={{ padding: '0 4px', marginLeft: 'auto' }}
                            >
                              <Trash2 size={12} color="var(--text-muted)" />
                            </button>
                          )}
                        </div>
                        <div className="comment-body">{c.body}</div>

                        {c.replies && c.replies.length > 0 && (
                          <div className="comment-replies">
                            {c.replies.map((reply) => (
                              <div key={reply.id} className="reply-bubble">
                                <div className="comment-header">
                                  <span className="comment-author">{reply.author.fullName}</span>
                                  <span className="comment-time">{new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="comment-body">{reply.body}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {replyParentId === c.id ? (
                          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
                            <input
                              className="form-control"
                              style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem' }}
                              placeholder="Write a reply..."
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                            />
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleAddReply(c.id)}
                            >
                              Reply
                            </button>
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => setReplyParentId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-ghost btn-sm text-xs"
                            style={{ padding: '2px 6px', marginTop: '4px' }}
                            onClick={() => {
                              setReplyParentId(c.id);
                              setReplyText('');
                            }}
                          >
                            Reply
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Attachments Tab */}
            {activeTab === 'attachments' && (
              <div>
                <label
                  className="btn btn-secondary btn-sm"
                  style={{ cursor: 'pointer', display: 'inline-flex', marginBottom: '1rem' }}
                >
                  <Upload size={13} />
                  <span>{uploading ? 'Uploading...' : 'Upload Document / Screenshot'}</span>
                  <input
                    type="file"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>

                <div className="attachments-list">
                  {attachments.length === 0 ? (
                    <p className="text-muted text-xs">No attachments uploaded yet.</p>
                  ) : (
                    attachments.map((att) => (
                      <div key={att.id} className="attachment-item">
                        <Paperclip size={15} color="var(--accent)" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '0.8125rem', fontWeight: 500 }} className="truncate">
                            {att.filename}
                          </div>
                          <div className="text-muted text-xs">
                            {formatBytes(att.size)} · {new Date(att.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(att)}
                          className="btn btn-ghost btn-sm"
                          title="Download"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeleteAttachment(att.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} color="var(--text-muted)" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Activity History Tab */}
            {activeTab === 'activity' && (
              <div className="activity-stream">
                {auditLogs.length === 0 ? (
                  <p className="text-muted text-xs">No audit logs recorded.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="activity-item">
                      <div className="activity-dot" />
                      <div>
                        <div style={{ fontSize: '0.8125rem' }}>
                          <strong>{log.user?.fullName || 'System'}</strong>{' '}
                          <span className="text-muted">{log.action.replace('_', ' ').toLowerCase()}</span>
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Properties Right Sidebar */}
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Workflow Status
              </label>
              <select
                className="form-control"
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Priority
              </label>
              <select
                className="form-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Type
              </label>
              <select
                className="form-control"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="TASK">Task</option>
                <option value="BUG">Bug</option>
                <option value="STORY">Story</option>
                <option value="EPIC">Epic</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.35rem' }}>
                Story Points
              </label>
              <input
                type="number"
                min="0"
                max="100"
                className="form-control"
                value={storyPoints ?? ''}
                onChange={(e) => setStoryPoints(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                placeholder="e.g. 5"
              />
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="text-muted">Assignee:</span>
                <span style={{ fontWeight: 600 }}>{issue.assignee?.fullName || 'Unassigned'}</span>
              </div>

              {currentUser && issue.assigneeId !== currentUser.id && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', marginBottom: '0.5rem', fontSize: '0.75rem' }}
                  onClick={async () => {
                    try {
                      setAssigneeId(currentUser.id);
                      await api.patch(`/issues/${issueId}`, { assigneeId: currentUser.id });
                      loadIssueDetails();
                      onUpdated();
                    } catch (err: any) {
                      setActionError(err.response?.data?.message || 'Failed to assign issue');
                    }
                  }}
                >
                  Assign to Me ({currentUser.fullName.split(' ')[0]})
                </button>
              )}

              {issue.assigneeId && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}
                  onClick={async () => {
                    try {
                      setAssigneeId(null);
                      await api.patch(`/issues/${issueId}`, { assigneeId: null });
                      loadIssueDetails();
                      onUpdated();
                    } catch (err: any) {
                      setActionError(err.response?.data?.message || 'Failed to unassign issue');
                    }
                  }}
                >
                  Unassign Task
                </button>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span className="text-muted">Reporter:</span>
                <span style={{ fontWeight: 600 }}>{issue.reporter?.fullName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-muted">Created:</span>
                <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
