import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';

export type ProductType = 'WINE' | 'CHEESE';

export interface AdminProductDto {
  id: string;
  type: ProductType;
  nameEn: string;
  nameFr: string;
  imageUrl: string;
  origin: string;
  price: any; 
  available: boolean;
}

export interface AdminCheeseDto {
  id: string;
  nameEn: string;
  nameFr: string;
  descriptionEn?: string;
  descriptionFr?: string;
  imageUrl: string;
  origin: string;
  type?: string;
  flavors?: string[];
  intensity?: number;
  price: any;
  available: boolean;
}

export interface SellerNoteDto {
  id: string;
  sellerId: string;
  productId: string;
  productType: ProductType;
  note: string;
  updatedAt: string;
}

export interface UpsertSellerNoteRequest {
  productId: string;
  productType: ProductType;
  note: string;
}

export interface TopProductStatDto {
  productType: ProductType;
  productId: string;
  recommendationCount: number;
  lastRecommendedAt: string;
}

@Injectable({ providedIn: 'root' })
export class SellerService {
  private readonly baseUrl = environment.sellerApiBaseUrl;

  constructor(private http: HttpClient) {}

  // PRODUCTS
  getProducts(): Observable<AdminProductDto[]> {
    return this.http.get<AdminProductDto[]>(`${this.baseUrl}/products`);
  }

  getCheese(id: string): Observable<AdminCheeseDto> {
    return this.http.get<AdminCheeseDto>(`${this.baseUrl}/products/cheeses/${id}`);
  }

  // NOTES
  getNote(productType: ProductType, productId: string): Observable<SellerNoteDto | null> {
    const params = new HttpParams()
      .set('productType', productType)
      .set('productId', productId);

    return this.http.get<SellerNoteDto | null>(`${this.baseUrl}/notes`, { params });
  }

  upsertNote(body: UpsertSellerNoteRequest): Observable<SellerNoteDto> {
    return this.http.put<SellerNoteDto>(`${this.baseUrl}/notes`, body);
  }

  deleteNote(productType: ProductType, productId: string): Observable<void> {
    const params = new HttpParams()
      .set('productType', productType)
      .set('productId', productId);

    return this.http.delete<void>(`${this.baseUrl}/notes`, { params });
  }

  // ANALYTICS
  topRecommended(limit = 10): Observable<TopProductStatDto[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<TopProductStatDto[]>(`${this.baseUrl}/analytics/top-recommended`, { params });
  }
}
