import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../../services/app-state.service';
import { TabService } from '../../../services/tab.service';
import { TaskService } from '../../../services/task.service';
import { Tab, TaskItem } from '../../../models/notelane.models';
import { TextEditorComponent } from './text-editor/text-editor.component';
import { TaskListComponent } from './task-list/task-list.component';
import { DialogsComponent } from '../dialogs/dialogs.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, TextEditorComponent, TaskListComponent, DialogsComponent],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.scss',
})
export class EditorComponent {
  @Input() onModeChange: ((mode: 'own' | 'shared' | 'trash') => void) | null = null;
  @Input() onOpenAdmin: (() => void) | null = null;

  protected readonly state = inject(AppStateService);
  private readonly tabs = inject(TabService);
  private readonly tasks = inject(TaskService);

  get selected() {
    return this.state.selected;
  }

  get user() {
    return this.state.user;
  }

  get mode() {
    return this.state.mode;
  }

  get toast() {
    return this.state.toast;
  }

  get activeDialog() {
    return this.state.activeDialog;
  }

  openAdmin(): void {
    this.onOpenAdmin?.();
  }

  save(): void {
    const tab = this.selected();
    if (!tab || tab.shared) return;
    this.tabs.saveTab(tab).subscribe({
      next: (updated) => {
        this.state.replaceSelected(updated);
        this.state.activeDialog.set('save');
      },
      error: () => this.state.setError('No se pudo guardar'),
    });
  }

  restore(tab: Tab): void {
    this.tabs.restore(tab).subscribe({
      next: () => {
        this.tabs.loadOwnTabs().subscribe((tabs) => this.state.tabs.set(tabs));
        this.tabs.loadDeletedTabs().subscribe((tabs) => this.state.deletedTabs.set(tabs));
      },
      error: () => this.state.setError('No se pudo restaurar'),
    });
  }

  hardDelete(tab: Tab): void {
    this.tabs.hardDelete(tab).subscribe({
      next: () => {
        this.tabs.loadOwnTabs().subscribe((tabs) => this.state.tabs.set(tabs));
        this.tabs.loadDeletedTabs().subscribe((tabs) => this.state.deletedTabs.set(tabs));
        this.state.selected.set(null);
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo eliminar'),
    });
  }

  undoDelete(): void {
    const current = this.state.toast();
    if (!current) return;
    this.state.tabs.update((tabs) => [...tabs, current.tab]);
    this.state.selectTab(current.tab);
    this.state.toast.set(null);
  }

  commitDeleteToast(): void {
    const current = this.state.toast();
    if (!current) return;
    this.state.toast.set(null);
    this.tabs.hardDelete(current.tab).subscribe({
      next: () => {
        this.tabs.loadOwnTabs().subscribe((tabs) => this.state.tabs.set(tabs));
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => {
        this.state.tabs.update((tabs) => [...tabs, current.tab]);
        this.state.selectTab(current.tab);
        this.state.setError('No se pudo eliminar');
      },
    });
  }

  removeTag(tag: any): void {
    const tab = this.selected();
    if (!tab || tab.shared) return;
    this.tabs.removeTag(tab, tag.id).subscribe({
      next: (updated) => {
        this.state.replaceSelected(updated);
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo quitar la etiqueta'),
    });
  }
}
