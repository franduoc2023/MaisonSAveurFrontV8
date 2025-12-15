import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { AdminUserProfileDto } from '../core/models/admin-user.model';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly baseUrl = `${environment.bffBaseUrl}/users`;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<AdminUserProfileDto[]> {
    return this.http.get<AdminUserProfileDto[]>(this.baseUrl);
  }

  updateUserRole(userId: string, newRole: string): Observable<AdminUserProfileDto> {
    return this.http.put<AdminUserProfileDto>(`${this.baseUrl}/${userId}/role`, null, {
      params: { role: newRole }
    });
  }
}
