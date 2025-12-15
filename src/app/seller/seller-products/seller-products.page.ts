import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
  IonContent, IonList, IonItem, IonLabel, IonThumbnail,
  IonSpinner, IonText, IonSegment, IonSegmentButton, IonSearchbar, IonBadge
} from '@ionic/angular/standalone';

import { SellerService, AdminProductDto, ProductType } from 'src/app/services/seller.service';

type ProductFilter = 'ALL' | ProductType;

@Component({
  selector: 'app-seller-products',
  templateUrl: './seller-products.page.html',
  styleUrls: ['./seller-products.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonList, IonItem, IonLabel, IonThumbnail,
    IonSpinner, IonText,
    IonSegment, IonSegmentButton,
    IonSearchbar,
    IonBadge
  ]
})
export class SellerProductsPage implements OnInit {
  loading = false;
  error: string | null = null;

  items: AdminProductDto[] = [];
  filterType: ProductFilter = 'ALL';
  query = '';

  constructor(
    private seller: SellerService,
    private router: Router
  ) {}

  ngOnInit() { this.load(); }
  ionViewWillEnter() { this.load(); }

  load() {
    this.loading = true;
    this.error = null;

    this.seller.getProducts().subscribe({
      next: (data) => {
        this.items = data ?? [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load products';
        this.loading = false;
      }
    });
  }

  trackById(_: number, item: AdminProductDto) { return item.id; }

  get filteredItems(): AdminProductDto[] {
    const q = this.query.trim().toLowerCase();

    return (this.items ?? []).filter(p => {
      const matchesType = this.filterType === 'ALL' ? true : p.type === this.filterType;
      const matchesQuery = !q ? true : (
        (p.nameEn ?? '').toLowerCase().includes(q) ||
        (p.nameFr ?? '').toLowerCase().includes(q) ||
        (p.origin ?? '').toLowerCase().includes(q) ||
        (p.id ?? '').toLowerCase().includes(q)
      );
      return matchesType && matchesQuery;
    });
  }

  onSegmentChange(value: any) {
    this.filterType = value as ProductFilter;
  }

  open(item: AdminProductDto) {
    this.router.navigate(['/seller-product', item.type, item.id]);
  }
}
