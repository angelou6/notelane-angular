import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminUser } from '../models/notelane.models';
import { NotelaneApi } from './notelane-api';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(NotelaneApi);

  getStats(): Observable<{ users: number; notes: number; tasks: number; total_items: number }> {
    return this.api.adminStats();
  }

  getUsers(deleted = false): Observable<AdminUser[]> {
    return this.api.adminUsers(deleted);
  }

  deleteUser(id: number): Observable<{ ok: boolean }> {
    return this.api.adminDeleteUser(id);
  }

  restoreUser(id: number): Observable<{ ok: boolean }> {
    return this.api.adminRestoreUser(id);
  }

  hardDeleteUser(id: number): Observable<{ ok: boolean }> {
    return this.api.adminHardDeleteUser(id);
  }
}
