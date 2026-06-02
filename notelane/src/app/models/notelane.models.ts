export interface User {
  id: number;
  username: string;
  is_admin: boolean;
  glow_color: string;
}

export interface Tag {
  id: number;
  text: string;
  color: string;
}

export interface TaskItem {
  id: number;
  description: string;
  done: boolean;
}

export type TabType = 'text' | 'tasks';

export interface Tab {
  id: number;
  title: string;
  type: TabType;
  content: string | TaskItem[];
  tags: Tag[];
  shared: boolean;
  owner_id?: number | null;
}

export interface AdminUser {
  id: number;
  username: string;
  note_count: number;
  task_count: number;
  total_items: number;
}
