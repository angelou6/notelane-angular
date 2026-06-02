import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Tab, TabType, Tag } from '../models/notelane.models';
import { NotelaneApi } from './notelane-api';

@Injectable({ providedIn: 'root' })
export class TabService {
  private readonly api = inject(NotelaneApi);

  createTab(type: TabType): Observable<Tab> {
    return this.api.createTab(type);
  }

  saveTab(tab: Tab): Observable<Tab> {
    return this.api.saveTab(tab);
  }

  softDelete(tab: Tab): Observable<{ ok: boolean }> {
    return this.api.softDelete(tab);
  }

  restore(tab: Tab): Observable<{ ok: boolean }> {
    return this.api.restore(tab);
  }

  hardDelete(tab: Tab): Observable<{ ok: boolean }> {
    return this.api.hardDelete(tab);
  }

  share(tab: Tab, username: string): Observable<{ ok: boolean }> {
    return this.api.share(tab, username);
  }

  copy(tab: Tab): Observable<Tab> {
    return this.api.copy(tab);
  }

  loadOwnTabs(tagId?: number): Observable<Tab[]> {
    return this.api.tabs(tagId);
  }

  loadSharedTabs(): Observable<Tab[]> {
    return this.api.sharedTabs();
  }

  loadDeletedTabs(): Observable<Tab[]> {
    return this.api.deletedTabs();
  }

  addTag(tab: Tab, text: string, color: string): Observable<Tab> {
    return this.api.addTag(tab, text, color);
  }

  removeTag(tab: Tab, tagId: number): Observable<Tab> {
    return this.api.removeTag(tab, tagId);
  }

  loadTags(): Observable<Tag[]> {
    return this.api.tags();
  }
}
