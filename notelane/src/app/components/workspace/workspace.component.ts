import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Tab } from '../../models/notelane.models';
import { AppStateService } from '../../services/app-state.service';
import { AuthService } from '../../services/auth.service';
import { TabService } from '../../services/tab.service';
import { SidebarComponent } from './sidebar/sidebar.component';
import { EditorComponent } from './editor/editor.component';

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent, EditorComponent],
  templateUrl: './workspace.component.html',
  styleUrl: './workspace.component.scss',
})
export class WorkspaceComponent implements OnInit {
  private readonly state = inject(AppStateService);
  private readonly auth = inject(AuthService);
  private readonly tabs = inject(TabService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  get sidebarCollapsed() {
    return this.state.sidebarCollapsed;
  }

  get user() {
    return this.state.user;
  }

  get mode() {
    return this.state.mode;
  }

  ngOnInit(): void {
    this.loadInitialData();
    this.route.paramMap.subscribe(() => {
      this.syncRouteToState();
    });
  }

  private loadInitialData(): void {
    this.tabs.loadOwnTabs().subscribe((tabs) => {
      this.state.tabs.set(tabs);
      this.syncRouteToState();
    });
    this.tabs.loadSharedTabs().subscribe((tabs) => {
      this.state.sharedTabs.set(tabs);
      this.syncRouteToState();
    });
    this.tabs.loadTags().subscribe((tags) => this.state.tags.set(tags));
  }

  private syncRouteToState(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    const shared = path.startsWith('shared');
    const trash = path === 'trash';
    const id = this.route.snapshot.paramMap.get('id');
    const type = this.route.snapshot.paramMap.get('type');

    if (shared) {
      this.state.mode.set('shared');
    } else if (trash) {
      this.state.mode.set('trash');
    } else {
      this.state.mode.set('own');
    }

    if (id && type) {
      const tabId = Number(id);
      const tabType = type === 'todo' ? 'tasks' : (type as 'text' | 'tasks');
      const sourceList = shared ? this.state.sharedTabs() : trash ? this.state.deletedTabs() : this.state.tabs();
      const tab = sourceList.find((t) => t.id === tabId && t.type === tabType);

      if (tab) {
        this.state.selectTab(tab);
      }
    } else if (!this.state.selected() && ((shared && this.state.sharedTabs().length) || (trash && this.state.deletedTabs().length) || (!shared && !trash && this.state.tabs().length))) {
      const sourceList = shared ? this.state.sharedTabs() : trash ? this.state.deletedTabs() : this.state.tabs();
      this.state.selectFallback(sourceList);
    }
  }

  toggleSidebar(): void {
    this.state.sidebarCollapsed.update((v) => !v);
  }

  selectTab(tab: Tab): void {
    this.state.selectTab(tab);

    if (this.state.mode() === 'trash') {
      return;
    }

    const route = this.state.mode() === 'shared' || tab.shared ? ['/shared', tab.type, tab.id] : [tab.type, tab.id];
    this.router.navigate(route);
  }

  setMode(mode: 'own' | 'shared' | 'trash'): void {
    this.state.mode.set(mode);
    this.state.selected.set(null);

    if (mode === 'own') {
      this.tabs.loadOwnTabs().subscribe((tabs) => {
        this.state.tabs.set(tabs);
        this.state.selectFallback(tabs);
      });
      this.router.navigate(['/']);
    } else if (mode === 'shared') {
      this.tabs.loadSharedTabs().subscribe((tabs) => {
        this.state.sharedTabs.set(tabs);
        this.state.selectFallback(tabs);
      });
      this.router.navigate(['/shared']);
    } else if (mode === 'trash') {
      this.tabs.loadDeletedTabs().subscribe((tabs) => this.state.deletedTabs.set(tabs));
    }
  }

  logout(): void {
    this.auth.logout().subscribe(() => {
      this.auth.handleLogout();
    });
  }

  openAdmin(): void {
    this.router.navigate(['/admin']);
  }
}
