import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  IonHeader, IonToolbar, IonTitle,
  IonContent, IonList, IonItem,
  IonLabel, IonSpinner, IonText, IonBadge,
  IonButtons, IonBackButton, IonThumbnail
} from '@ionic/angular/standalone';

import { forkJoin } from 'rxjs';

import {
  SellerService,
  TopProductStatDto,
  AdminProductDto
} from 'src/app/services/seller.service';

type StatView = TopProductStatDto & {
  product?: AdminProductDto | null;
};

@Component({
  selector: 'app-seller-analytics',
  standalone: true,
  templateUrl: './seller-analytics.page.html',
  styleUrls: ['./seller-analytics.page.scss'],
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle,
    IonContent, IonList, IonItem,
    IonLabel, IonSpinner, IonText, IonBadge,
    IonButtons, IonBackButton, IonThumbnail
  ]
})
export class SellerAnalyticsPage implements OnInit {

  loading = false;
  error: string | null = null;

  items: StatView[] = [];

  constructor(private seller: SellerService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;

    forkJoin({
      stats: this.seller.topRecommended(10),
      products: this.seller.getProducts()
    }).subscribe({
      next: ({ stats, products }) => {
        const list = stats ?? [];
        const all = products ?? [];

        const byId = new Map<string, AdminProductDto>();
        all.forEach(p => byId.set(p.id, p));

        this.items = list.map(s => ({
          ...s,
          product: byId.get(s.productId) ?? null
        }));

        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load analytics';
        this.loading = false;
      }
    });
  }

  trackById(_: number, item: StatView) {
    return `${item.productType}-${item.productId}`;
  }

  displayName(p?: AdminProductDto | null) {
    if (!p) return 'Unknown product';
    return p.nameEn || p.nameFr || p.id;
  }
}
