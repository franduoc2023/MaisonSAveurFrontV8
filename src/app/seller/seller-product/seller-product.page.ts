import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
  IonContent, IonItem, IonLabel, IonThumbnail,
  IonTextarea, IonButton, IonSpinner, IonText
} from '@ionic/angular/standalone';

import {
  SellerService,
  AdminProductDto,
  SellerNoteDto,
  ProductType
} from 'src/app/services/seller.service';

@Component({
  selector: 'app-seller-product',
  standalone: true,
  templateUrl: './seller-product.page.html',
  styleUrls: ['./seller-product.page.scss'],
  imports: [
    CommonModule,
    FormsModule, 
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton,
    IonContent, IonItem, IonLabel, IonThumbnail,
    IonTextarea, IonButton, IonSpinner, IonText
  ]
})
export class SellerProductPage implements OnInit {

  loading = true;
  saving = false;
  error: string | null = null;

  product!: AdminProductDto;
  note: SellerNoteDto | null = null;
  noteText = '';

  productId!: string;
  productType!: ProductType;

  constructor(
    private route: ActivatedRoute,
    private seller: SellerService
  ) {}

  ngOnInit() {
    this.productType = this.route.snapshot.paramMap.get('type') as ProductType;
    this.productId = this.route.snapshot.paramMap.get('id')!;

    this.load();
  }

  load() {
    this.loading = true;
    this.error = null;

    this.seller.getProducts().subscribe({
      next: products => {
        const found = products.find(p => p.id === this.productId);
        if (!found) {
          this.error = 'Product not found';
          this.loading = false;
          return;
        }

        this.product = found;
        this.loadNote();
      },
      error: err => {
        this.error = err?.message ?? 'Failed to load product';
        this.loading = false;
      }
    });
  }

  loadNote() {
    this.seller.getNote(this.productType, this.productId).subscribe({
      next: note => {
        this.note = note;
        this.noteText = note?.note ?? '';
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  saveNote() {
    this.saving = true;

    this.seller.upsertNote({
      productId: this.productId,
      productType: this.productType,
      note: this.noteText
    }).subscribe({
      next: note => {
        this.note = note;
        this.saving = false;
      },
      error: err => {
        this.error = err?.message ?? 'Failed to save note';
        this.saving = false;
      }
    });
  }

  deleteNote() {
    if (!this.note) return;

    this.saving = true;
    this.seller.deleteNote(this.productType, this.productId).subscribe({
      next: () => {
        this.note = null;
        this.noteText = '';
        this.saving = false;
      },
      error: err => {
        this.error = err?.message ?? 'Failed to delete note';
        this.saving = false;
      }
    });
  }
}
