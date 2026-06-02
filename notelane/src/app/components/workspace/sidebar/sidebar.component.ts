import { CommonModule } from '@angular/common';
import { Component, Input, computed, effect, inject, signal } from '@angular/core';
import { AppStateService } from '../../../services/app-state.service';
import { TabService } from '../../../services/tab.service';
import { Tab } from '../../../models/notelane.models';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  @Input() onModeChange: ((mode: 'own' | 'shared' | 'trash') => void) | null = null;
  @Input() onSelectTab: ((tab: Tab) => void) | null = null;
  @Input() onLogout: (() => void) | null = null;
  @Input() onOpenAdmin: (() => void) | null = null;

  private readonly state = inject(AppStateService);
  private readonly tabs = inject(TabService);
  readonly avatarUrl = computed(() => {
    const current = this.state.user();
    const version = this.state.avatarVersion();
    return current ? `/api/users/${current.id}/avatar?v=${version}` : '';
  });
  readonly avatarError = signal(false);

  constructor() {
    effect(() => {
      this.state.user();
      this.state.avatarVersion();
      this.avatarError.set(false);
    });
  }

  get user() {
    return this.state.user;
  }

  get mode() {
    return this.state.mode;
  }

  get visibleTabs() {
    return this.state.visibleTabs;
  }

  get tags() {
    return this.state.tags;
  }

  get selectedTagId() {
    return this.state.selectedTagId;
  }

  get selected() {
    return this.state.selected;
  }

  selectTab(tab: Tab): void {
    this.state.selectTab(tab);
    this.onSelectTab?.(tab);
  }

  requestDelete(tab: Tab): void {
    if (tab.shared) return;
    this.state.tabs.update((tabs) => tabs.filter((t) => t.id !== tab.id || t.type !== tab.type));
    if (this.selected()?.id === tab.id && this.selected()?.type === tab.type) {
      this.state.selectFallback(this.state.tabs());
    }
    this.state.toast.set({ tab, seconds: 5 });
    const countdownInterval = window.setInterval(() => {
      const current = this.state.toast();
      if (!current) return;
      this.state.toast.set({ ...current, seconds: Math.max(0, current.seconds - 1) });
    }, 1000);

    const timer = window.setTimeout(() => {
      window.clearInterval(countdownInterval);
      const toast = this.state.toast();
      if (!toast) return;
      this.tabs.hardDelete(toast.tab).subscribe(() => {
        this.tabs.loadOwnTabs().subscribe((newTabs) => this.state.tabs.set(newTabs));
        this.state.toast.set(null);
      });
    }, 5000);
  }

  undoDelete(): void {
    const current = this.state.toast();
    if (!current) return;
    this.state.tabs.update((tabs) => [...tabs, current.tab]);
    this.state.selectTab(current.tab);
    this.state.toast.set(null);
  }

  filterByTag(tagId: number | null): void {
    this.state.selectedTagId.set(tagId);
  }

  openCreateDialog(): void {
    this.state.activeDialog.set('note');
  }

  openProfileDialog(): void {
    this.state.activeDialog.set('profile');
  }

  onAvatarError(): void {
    this.avatarError.set(true);
  }

  setMode(mode: 'own' | 'shared' | 'trash'): void {
    this.onModeChange?.(mode);
  }

  logout(): void {
    this.onLogout?.();
  }
}
