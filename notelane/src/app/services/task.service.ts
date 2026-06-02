import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Tab } from '../models/notelane.models';
import { NotelaneApi } from './notelane-api';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly api = inject(NotelaneApi);

  addTaskItem(tab: Tab, description: string): Observable<Tab> {
    return this.api.addTaskItem(tab, description);
  }

  updateTaskItem(tab: Tab, itemId: number, description: string): Observable<Tab> {
    return this.api.updateTaskItem(tab, itemId, description);
  }

  toggleTaskItem(tab: Tab, itemId: number): Observable<Tab> {
    return this.api.toggleTaskItem(tab, itemId);
  }

  deleteTaskItem(tab: Tab, itemId: number): Observable<Tab> {
    return this.api.deleteTaskItem(tab, itemId);
  }
}
