// admin-products.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AlertController } from '@ionic/angular';
import { Router } from '@angular/router';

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
  IonThumbnail,
  IonSpinner,
  IonText,
  IonSegment,
  IonSegmentButton,
  IonSearchbar,
  IonBadge
} from '@ionic/angular/standalone';

import { AdminProductsService } from 'src/app/services/admin-products.service';
import { AdminProductDto, ProductType } from 'src/app/core/models/admin-product.model';

type ProductFilter = 'ALL' | ProductType;

@Component({
  selector: 'app-admin-products',
  templateUrl: './admin-products.page.html',
  styleUrls: ['./admin-products.page.scss'],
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
export class AdminProductsPage implements OnInit {
  loading = false;
  error: string | null = null;

  items: AdminProductDto[] = [];

  filterType: ProductFilter = 'ALL';
  query = '';

  constructor(
    private productsService: AdminProductsService,
    private alertCtrl: AlertController,
    private router: Router
  ) {}

  ngOnInit() {
    this.load();
  }

  ionViewWillEnter() {
    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;

    this.productsService.getAllProducts().subscribe({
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

  trackById(_: number, item: AdminProductDto) {
    return item.id;
  }

  get filteredItems(): AdminProductDto[] {
    const q = this.query.trim().toLowerCase();

    return (this.items ?? []).filter(p => {
      const matchesType = this.filterType === 'ALL' ? true : p.type === this.filterType;
      const matchesQuery = !q
        ? true
        : (p.nameEn?.toLowerCase().includes(q)
          || p.nameFr?.toLowerCase().includes(q)
          || p.origin?.toLowerCase().includes(q)
          || p.id?.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
  }

  onSegmentChange(value: any) {
    this.filterType = value as ProductFilter;
  }

  createWine() {
    this.router.navigate(['/admin-products/wine/new']);
  }

  createCheese() {
    this.router.navigate(['/admin-products/cheese/new']);
  }

  edit(item: AdminProductDto) {
    if (item.type === 'WINE') {
      this.router.navigate(['/admin-products/wine', item.id]);
    } else {
      this.router.navigate(['/admin-products/cheese', item.id]);
    }
  }

  async confirmDelete(item: AdminProductDto) {
    const alert = await this.alertCtrl.create({
      header: 'Delete product?',
      message: `This will delete <b>${item.nameEn}</b> (${item.type}).`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => this.delete(item) }
      ]
    });

    await alert.present();
  }

  private delete(item: AdminProductDto) {
    const before = this.items;
    this.items = (this.items ?? []).filter(x => x.id !== item.id);

    const obs = item.type === 'WINE'
      ? this.productsService.deleteWine(item.id)
      : this.productsService.deleteCheese(item.id);

    obs.subscribe({
      next: () => {},
      error: (err) => {
        this.items = before;
        this.error = err?.error?.message ?? err?.message ?? 'Failed to delete product';
      }
    });
  }
}
