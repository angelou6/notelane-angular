import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.scss',
})
export class AuthComponent {
  private readonly auth = inject(AuthService);
  private readonly state = inject(AppStateService);
  private readonly router = inject(Router);

  authMode = signal<'login' | 'register'>('login');
  auth_form = { username: '', password: '', confirm: '', admin: false };

  get error() {
    return this.state.error;
  }

  toggleAuthMode(): void {
    this.authMode.update((mode) => (mode === 'login' ? 'register' : 'login'));
    this.state.clearMessages();
  }

  submitAuth(): void {
    this.state.clearMessages();

    const request =
      this.authMode() === 'login'
        ? this.auth.login(this.auth_form.username, this.auth_form.password)
        : this.auth.register(this.auth_form.username, this.auth_form.password, this.auth_form.confirm, this.auth_form.admin);

    request.subscribe({
      next: (user) => {
        this.auth.setUser(user);
        this.router.navigate(['/']);
      },
      error: (err) => this.state.setError(err.error?.detail ?? 'Error de autenticacion'),
    });
  }
}
