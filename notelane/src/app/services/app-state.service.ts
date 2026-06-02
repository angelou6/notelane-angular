import { Injectable, computed, signal } from '@angular/core';
import { AdminUser, Tab, Tag, TaskItem, User } from '../models/notelane.models';

export type ViewMode = 'own' | 'shared' | 'trash' | 'admin';
export type DialogName = 'note' | 'save' | 'share' | 'tag' | 'copy' | 'profile' | null;

@Injectable({ providedIn: 'root' })
export class AppStateService {
  user = signal<User | null>(null);
  avatarVersion = signal(0);
  tabs = signal<Tab[]>([]);
  sharedTabs = signal<Tab[]>([]);
  deletedTabs = signal<Tab[]>([]);
  tags = signal<Tag[]>([]);
  selected = signal<Tab | null>(null);
  mode = signal<ViewMode>('own');
  error = signal('');
  notice = signal('');
  authMode = signal<'login' | 'register'>('login');
  adminUsers = signal<AdminUser[]>([]);
  deletedUsers = signal<AdminUser[]>([]);
  stats = signal<{ users: number; notes: number; tasks: number; total_items: number } | null>(null);
  activeDialog = signal<DialogName>(null);
  toast = signal<{ tab: Tab; seconds: number } | null>(null);
  editingTaskId = signal<number | null>(null);
  sidebarCollapsed = signal(false);
  selectedTagId = signal<number | null>(null);

  visibleTabs = computed(() => {
    if (this.mode() === 'shared') return this.sharedTabs();
    if (this.mode() === 'trash') return this.deletedTabs();
    return this.tags().length > 0 && this.selectedTagId() !== null
      ? this.tabs().filter((tab) => tab.tags.some((tag) => tag.id === this.selectedTagId()))
      : this.tabs();
  });

  clearMessages(): void {
    this.error.set('');
    this.notice.set('');
  }

  setError(msg: string): void {
    this.error.set(msg);
  }

  setNotice(msg: string): void {
    this.notice.set(msg);
  }

  replaceSelected(tab: Tab, notice = ''): void {
    this.selected.set(tab);
    this.tabs.update((tabs) =>
      tabs.map((item) => (item.id === tab.id && item.type === tab.type ? tab : item)),
    );
    if (notice) this.setNotice(notice);
  }

  selectTab(tab: Tab): void {
    this.selected.set({
      ...tab,
      tags: [...tab.tags],
      content: Array.isArray(tab.content) ? [...tab.content] : tab.content,
    });
    this.clearMessages();
  }

  selectFallback(tabs: Tab[]): void {
    if (tabs.length) {
      this.selectTab(tabs[0]);
    } else {
      this.selected.set(null);
    }
  }

  taskItems(tab: Tab | null): TaskItem[] {
    return tab && Array.isArray(tab.content) ? tab.content : [];
  }

  pendingTasks(tab: Tab | null): TaskItem[] {
    return this.taskItems(tab).filter((item) => !item.done);
  }

  completedTasks(tab: Tab | null): TaskItem[] {
    return this.taskItems(tab).filter((item) => item.done);
  }

  logout(): void {
    this.user.set(null);
    this.tabs.set([]);
    this.selected.set(null);
    this.mode.set('own');
    this.selectedTagId.set(null);
  }
}
