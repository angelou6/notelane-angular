import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppStateService } from '../../services/app-state.service';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements OnInit {
  private readonly state = inject(AppStateService);
  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);

  get user() {
    return this.state.user;
  }

  get stats() {
    return this.state.stats;
  }

  get adminUsers() {
    return this.state.adminUsers;
  }

  get deletedUsers() {
    return this.state.deletedUsers;
  }

  ngOnInit(): void {
    this.loadAdminData();
  }

  private loadAdminData(): void {
    this.admin.getStats().subscribe((stats) => this.state.stats.set(stats));
    this.admin.getUsers(false).subscribe((users) => this.state.adminUsers.set(users));
    this.admin.getUsers(true).subscribe((users) => this.state.deletedUsers.set(users));
  }

  deleteUser(userId: number): void {
    this.admin.deleteUser(userId).subscribe(() => this.loadAdminData());
  }

  restoreUser(userId: number): void {
    this.admin.restoreUser(userId).subscribe(() => this.loadAdminData());
  }

  hardDeleteUser(userId: number): void {
    this.admin.hardDeleteUser(userId).subscribe(() => this.loadAdminData());
  }

  backToNotes(): void {
    this.router.navigate(['/']);
  }
}
