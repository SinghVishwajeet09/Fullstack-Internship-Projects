export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  createdAt: string;
  projects?: Project[];
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description?: string;
  workspaceId: string;
  createdAt: string;
  boards?: Board[];
  sprints?: Sprint[];
  _count?: { issues: number };
}

export interface Board {
  id: string;
  name: string;
  projectId: string;
  columns: BoardColumn[];
}

export interface BoardColumn {
  id: string;
  name: string;
  position: number;
  color: string;
  boardId: string;
  issues: Issue[];
}

export interface Issue {
  id: string;
  title: string;
  description?: string;
  type: 'TASK' | 'BUG' | 'STORY' | 'EPIC';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  position: number;
  storyPoints?: number;
  projectId: string;
  columnId?: string;
  sprintId?: string;
  assigneeId?: string;
  reporterId: string;
  createdAt: string;
  updatedAt: string;
  assignee?: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  reporter?: Pick<User, 'id' | 'fullName'>;
  column?: Pick<BoardColumn, 'id' | 'name'>;
  sprint?: Pick<Sprint, 'id' | 'name'>;
  labels?: { label: Label }[];
  _count?: { comments: number; attachments: number };
}

export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  status: 'PLANNING' | 'ACTIVE' | 'COMPLETED';
  startDate?: string;
  endDate?: string;
  projectId: string;
  issues?: Issue[];
  _count?: { issues: number };
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Comment {
  id: string;
  body: string;
  createdAt: string;
  issueId: string;
  authorId: string;
  parentId?: string;
  author: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  replies?: Comment[];
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T;
  message?: string;
}

