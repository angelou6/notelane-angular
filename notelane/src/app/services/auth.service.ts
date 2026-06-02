import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../models/notelane.models';
import { NotelaneApi } from './notelane-api';
import { AppStateService } from './app-state.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(NotelaneApi);
  private readonly state = inject(AppStateService);
  private readonly router = inject(Router);

  login(username: string, password: string): Observable<User> {
    return this.api.login(username, password);
  }

  register(username: string, password: string, passwordConfirm: string, isAdmin: boolean): Observable<User> {
    return this.api.register(username, password, passwordConfirm, isAdmin);
  }

  logout(): Observable<{ ok: boolean }> {
    return this.api.logout();
  }

  getCurrentUser(): Observable<User> {
    return this.api.me();
  }

  updateProfile(username: string, glowColor: string): Observable<User> {
    return this.api.updateMe(username, glowColor);
  }

  uploadAvatar(file: File): Observable<{ ok: boolean }> {
    return this.api.uploadAvatar(file);
  }

  setUser(user: User): void {
    this.state.user.set(user);
  }

  handleLogout(): void {
    this.state.logout();
    this.router.navigate(['/login']);
  }
}
