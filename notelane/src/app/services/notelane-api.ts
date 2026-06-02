import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminUser, Tab, TabType, Tag, User } from '../models/notelane.models';

@Injectable({ providedIn: 'root' })
export class NotelaneApi {
  private readonly http = inject(HttpClient);
  private readonly api = '/api';

  me(): Observable<User> {
    return this.http.get<User>(`${this.api}/me`, { withCredentials: true });
  }

  login(username: string, password: string): Observable<User> {
    return this.http.post<User>(
      `${this.api}/auth/login`,
      { username, password },
      { withCredentials: true },
    );
  }

  register(
    username: string,
    password: string,
    passwordConfirm: string,
    isAdmin: boolean,
  ): Observable<User> {
    return this.http.post<User>(
      `${this.api}/auth/register`,
      { username, password, password_confirm: passwordConfirm, is_admin: isAdmin },
      { withCredentials: true },
    );
  }

  logout(): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/auth/logout`,
      {},
      { withCredentials: true },
    );
  }

  updateMe(username: string, glowColor: string): Observable<User> {
    return this.http.patch<User>(
      `${this.api}/me`,
      { username, glow_color: glowColor },
      { withCredentials: true },
    );
  }

  uploadAvatar(file: File): Observable<{ ok: boolean }> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ ok: boolean }>(`${this.api}/me/avatar`, form, {
      withCredentials: true,
    });
  }

  tabs(tagId?: number): Observable<Tab[]> {
    const options = tagId
      ? { params: { tag_id: tagId }, withCredentials: true }
      : { withCredentials: true };
    return this.http.get<Tab[]>(`${this.api}/tabs`, options);
  }

  sharedTabs(): Observable<Tab[]> {
    return this.http.get<Tab[]>(`${this.api}/tabs/shared`, { withCredentials: true });
  }

  deletedTabs(): Observable<Tab[]> {
    return this.http.get<Tab[]>(`${this.api}/tabs/deleted`, { withCredentials: true });
  }

  createTab(type: TabType): Observable<Tab> {
    return this.http.post<Tab>(`${this.api}/tabs/${type}`, {}, { withCredentials: true });
  }

  saveTab(tab: Tab): Observable<Tab> {
    return this.http.patch<Tab>(
      `${this.api}/tabs/${tab.type}/${tab.id}`,
      { title: tab.title, content: typeof tab.content === 'string' ? tab.content : '' },
      { withCredentials: true },
    );
  }

  softDelete(tab: Tab): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/tabs/${tab.type}/${tab.id}/soft-delete`,
      {},
      { withCredentials: true },
    );
  }

  restore(tab: Tab): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/tabs/${tab.type}/${tab.id}/restore`,
      {},
      { withCredentials: true },
    );
  }

  hardDelete(tab: Tab): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`${this.api}/tabs/${tab.type}/${tab.id}`, {
      withCredentials: true,
    });
  }

  share(tab: Tab, username: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/tabs/${tab.type}/${tab.id}/share`,
      { username },
      { withCredentials: true },
    );
  }

  copy(tab: Tab): Observable<Tab> {
    return this.http.post<Tab>(
      `${this.api}/tabs/${tab.type}/${tab.id}/copy`,
      {},
      { withCredentials: true },
    );
  }

  tags(): Observable<Tag[]> {
    return this.http.get<Tag[]>(`${this.api}/tags`, { withCredentials: true });
  }

  addTag(tab: Tab, text: string, color: string): Observable<Tab> {
    return this.http.post<Tab>(
      `${this.api}/tabs/${tab.type}/${tab.id}/tags`,
      { text, color },
      { withCredentials: true },
    );
  }

  removeTag(tab: Tab, tagId: number): Observable<Tab> {
    return this.http.delete<Tab>(`${this.api}/tabs/${tab.type}/${tab.id}/tags/${tagId}`, {
      withCredentials: true,
    });
  }

  addTaskItem(tab: Tab, description: string): Observable<Tab> {
    return this.http.post<Tab>(
      `${this.api}/tasks/${tab.id}/items`,
      { description },
      { withCredentials: true },
    );
  }

  updateTaskItem(tab: Tab, itemId: number, description: string): Observable<Tab> {
    return this.http.patch<Tab>(
      `${this.api}/tasks/${tab.id}/items/${itemId}`,
      { description },
      { withCredentials: true },
    );
  }

  toggleTaskItem(tab: Tab, itemId: number): Observable<Tab> {
    return this.http.post<Tab>(
      `${this.api}/tasks/${tab.id}/items/${itemId}/toggle`,
      {},
      { withCredentials: true },
    );
  }

  deleteTaskItem(tab: Tab, itemId: number): Observable<Tab> {
    return this.http.delete<Tab>(`${this.api}/tasks/${tab.id}/items/${itemId}`, {
      withCredentials: true,
    });
  }

  adminStats(): Observable<{ users: number; notes: number; tasks: number; total_items: number }> {
    return this.http.get<{ users: number; notes: number; tasks: number; total_items: number }>(
      `${this.api}/admin/stats`,
      { withCredentials: true },
    );
  }

  adminUsers(deleted = false): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.api}/admin/users`, {
      params: { deleted },
      withCredentials: true,
    });
  }

  adminDeleteUser(id: number): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/admin/users/${id}/delete`,
      {},
      { withCredentials: true },
    );
  }

  adminRestoreUser(id: number): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.api}/admin/users/${id}/restore`,
      {},
      { withCredentials: true },
    );
  }

  adminHardDeleteUser(id: number): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`${this.api}/admin/users/${id}`, {
      withCredentials: true,
    });
  }
}
