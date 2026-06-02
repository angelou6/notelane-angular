import { Injectable, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppStateService } from '../services/app-state.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard {
  private readonly state = inject(AppStateService);
  private readonly router = inject(Router);

  canActivate: CanActivateFn = () => {
    if (this.state.user()) {
      return true;
    }
    this.router.navigate(['/login']);
    return false;
  };
}

@Injectable({ providedIn: 'root' })
export class AdminGuard {
  private readonly state = inject(AppStateService);
  private readonly router = inject(Router);

  canActivate: CanActivateFn = () => {
    if (this.state.user()?.is_admin) {
      return true;
    }
    this.router.navigate(['/']);
    return false;
  };
}

export const authGuard: CanActivateFn = () => {
  const appState = inject(AppStateService);
  const router = inject(Router);

  if (appState.user()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = () => {
  const appState = inject(AppStateService);
  const router = inject(Router);

  if (appState.user()?.is_admin) {
    return true;
  }
  return router.createUrlTree(['/']);
};
