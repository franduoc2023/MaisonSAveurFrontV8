import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonBackButton,
  IonButtons,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonSearchbar,
  IonBadge
} from '@ionic/angular/standalone';

import { AdminUsersService } from 'src/app/services/admin-users.service';
import { AdminUserProfileDto } from 'src/app/core/models/admin-user.model';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-admin-users',
  templateUrl: './admin-users.page.html',
  styleUrls: ['./admin-users.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonContent, IonList, IonItem, IonLabel,
    IonSelect, IonSelectOption,
    IonSpinner, IonText,
    IonSearchbar,
    IonBadge
  ]
})
export class AdminUsersPage implements OnInit {

  private auth = inject(AuthService);

  loading = false;
  error: string | null = null;

  items: AdminUserProfileDto[] = [];

  roleOptions = ['ADMIN', 'SELLER', 'CUSTOMER', 'VISITOR'];

  query = '';

  // id del usuario logueado (admin actual)
  currentUserId: string | null = null;

  constructor(private usersService: AdminUsersService) {}

  ngOnInit() {
    this.currentUserId = this.auth.userProfile?.oid ?? null;

    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;

    this.currentUserId = this.auth.userProfile?.oid ?? this.currentUserId;

    this.usersService.getAllUsers().subscribe({
      next: (data) => {
        this.items = data ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load users';
        this.loading = false;
      }
    });
  }

  isCurrentUser(u: AdminUserProfileDto): boolean {
    const me = (this.currentUserId ?? '').trim();
    const id = (u?.id ?? '').trim();
    if (!me || !id) return false;
    return me === id;
  }

  get filteredItems(): AdminUserProfileDto[] {
    const q = this.query.trim().toLowerCase();

    return (this.items ?? []).filter(u => {
      if (!q) return true;

      const name = (u.displayName ?? '').toLowerCase();
      const email = (u.email ?? '').toLowerCase();
      const id = (u.id ?? '').toLowerCase();
      const role = (u.role ?? '').toLowerCase();

      return name.includes(q) || email.includes(q) || id.includes(q) || role.includes(q);
    });
  }

  changeRole(user: AdminUserProfileDto, newRole: string) {
    if (!newRole || newRole === user.role) return;

    if (this.isCurrentUser(user)) {
      this.error = 'You cannot change your own role.';
      return;
    }

    this.usersService.updateUserRole(user.id, newRole).subscribe({
      next: (updated) => {
        user.role = updated.role;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to update role';
      }
    });
  }
}
