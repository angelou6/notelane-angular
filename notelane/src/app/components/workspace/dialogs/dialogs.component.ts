import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppStateService } from '../../../services/app-state.service';
import { TabService } from '../../../services/tab.service';
import { AuthService } from '../../../services/auth.service';
import { Tab } from '../../../models/notelane.models';

@Component({
  selector: 'app-dialogs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dialogs.component.html',
  styleUrl: './dialogs.component.scss',
})
export class DialogsComponent {
  protected readonly state = inject(AppStateService);
  private readonly tabs = inject(TabService);
  private readonly auth = inject(AuthService);

  noteType: 'text' | 'tasks' = 'text';
  newTag = { text: '', color: '#2f80ed' };
  shareUsername = '';
  profile = { username: '', glowColor: '#00ffff' };
  readonly avatarUrl = computed(() => {
    const current = this.state.user();
    const version = this.state.avatarVersion();
    return current ? `/api/users/${current.id}/avatar?v=${version}` : '';
  });
  readonly avatarError = signal(false);

  constructor() {
    effect(() => {
      if (this.activeDialog() === 'profile') {
        this.syncProfileFromUser();
      }
    });
    effect(() => {
      this.state.user();
      this.state.avatarVersion();
      this.avatarError.set(false);
    });
  }

  get activeDialog() {
    return this.state.activeDialog;
  }

  get selected() {
    return this.state.selected;
  }

  get error() {
    return this.state.error;
  }

  get user() {
    return this.state.user;
  }

  closeDialog(): void {
    this.state.activeDialog.set(null);
  }

  createFromDialog(): void {
    this.tabs.createTab(this.noteType).subscribe({
      next: (tab) => {
        this.state.tabs.update((tabs) => [...tabs, tab]);
        this.state.mode.set('own');
        this.state.selectTab(tab);
        this.closeDialog();
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo crear el elemento'),
    });
  }

  addTag(): void {
    const tab = this.selected();
    if (!tab || tab.shared || !this.newTag.text.trim()) return;
    this.tabs.addTag(tab, this.newTag.text.trim(), this.newTag.color).subscribe({
      next: (updated) => {
        this.newTag.text = '';
        this.state.replaceSelected(updated, 'Etiqueta agregada');
        this.closeDialog();
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo agregar la etiqueta'),
    });
  }

  removeTag(tagId: number): void {
    const tab = this.selected();
    if (!tab || tab.shared) return;
    this.tabs.removeTag(tab, tagId).subscribe({
      next: (updated) => {
        this.state.replaceSelected(updated);
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo quitar la etiqueta'),
    });
  }

  share(): void {
    const tab = this.selected();
    if (!tab || tab.shared || !this.shareUsername.trim()) return;
    this.tabs.share(tab, this.shareUsername.trim()).subscribe({
      next: () => {
        this.shareUsername = '';
        this.closeDialog();
        this.tabs.loadSharedTabs().subscribe((tabs) => this.state.sharedTabs.set(tabs));
      },
      error: (err) => this.state.setError(err.error?.detail ?? 'No se pudo compartir'),
    });
  }

  copyShared(): void {
    const tab = this.selected();
    if (!tab?.shared) return;
    this.tabs.copy(tab).subscribe({
      next: (copy) => {
        this.state.tabs.update((tabs) => [...tabs, copy]);
        this.state.mode.set('own');
        this.state.selectTab(copy);
        this.closeDialog();
        this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
      },
      error: () => this.state.setError('No se pudo copiar'),
    });
  }

  saveProfile(): void {
    this.auth.updateProfile(this.profile.username, this.profile.glowColor).subscribe({
      next: (user) => {
        this.state.user.set(user);
        this.closeDialog();
      },
      error: (err) => this.state.setError(err.error?.detail ?? 'No se pudo guardar el perfil'),
    });
  }

  uploadAvatar(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.auth.uploadAvatar(file).subscribe({
      next: () => {
        this.state.setNotice('Avatar guardado');
        this.state.avatarVersion.update((value) => value + 1);
        this.avatarError.set(false);
      },
      error: () => this.state.setError('No se pudo subir el avatar'),
    });
  }

  onAvatarError(): void {
    this.avatarError.set(true);
  }

  private syncProfileFromUser(): void {
    const current = this.user();
    if (!current) return;
    this.profile = { username: current.username, glowColor: current.glow_color };
  }
}
