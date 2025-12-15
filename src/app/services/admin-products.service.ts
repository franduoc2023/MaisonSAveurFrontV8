import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

import { AdminProductDto } from '../core/models/admin-product.model';
import { AdminWineDto, CreateUpdateWineRequest } from '../core/models/admin-wine.model';
import { AdminCheeseDto, CreateUpdateCheeseRequest } from '../core/models/admin-cheese.model';

@Injectable({ providedIn: 'root' })
export class AdminProductsService {
  private readonly baseUrl = `${environment.bffBaseUrl}/products`;

  constructor(private http: HttpClient) {}

  getAllProducts(): Observable<AdminProductDto[]> {
    return this.http.get<AdminProductDto[]>(this.baseUrl);
  }

  // Wine
  getWine(id: string): Observable<AdminWineDto> {
    return this.http.get<AdminWineDto>(`${this.baseUrl}/wines/${id}`);
  }

  createWine(body: CreateUpdateWineRequest): Observable<AdminWineDto> {
    return this.http.post<AdminWineDto>(`${this.baseUrl}/wines`, body);
  }

  updateWine(id: string, body: CreateUpdateWineRequest): Observable<AdminWineDto> {
    return this.http.put<AdminWineDto>(`${this.baseUrl}/wines/${id}`, body);
  }

  deleteWine(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/wines/${id}`);
  }

  // Cheese
  getCheese(id: string): Observable<AdminCheeseDto> {
    return this.http.get<AdminCheeseDto>(`${this.baseUrl}/cheeses/${id}`);
  }

  createCheese(body: CreateUpdateCheeseRequest): Observable<AdminCheeseDto> {
    return this.http.post<AdminCheeseDto>(`${this.baseUrl}/cheeses`, body);
  }

  updateCheese(id: string, body: CreateUpdateCheeseRequest): Observable<AdminCheeseDto> {
    return this.http.put<AdminCheeseDto>(`${this.baseUrl}/cheeses/${id}`, body);
  }

  deleteCheese(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/cheeses/${id}`);
  }
}
