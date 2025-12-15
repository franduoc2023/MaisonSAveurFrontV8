import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { HomeCmsConfigDto } from '../core/models/home-cms.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminCmsService {
  private readonly baseUrl = `${environment.bffBaseUrl}/cms`;

  constructor(private http: HttpClient) {}

  getHomeConfig(): Observable<HomeCmsConfigDto> {
    return this.http.get<HomeCmsConfigDto>(`${this.baseUrl}/home`);
  }

  updateHomeConfig(body: HomeCmsConfigDto): Observable<HomeCmsConfigDto> {
    return this.http.put<HomeCmsConfigDto>(`${this.baseUrl}/home`, body);
  }
}
