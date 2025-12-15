import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import {
  IonBackButton, IonButtons, IonButton, IonContent, IonHeader, IonTitle, IonToolbar,
  IonItem, IonLabel, IonInput, IonTextarea, IonToggle, IonSpinner, IonText,
  IonSelect, IonSelectOption
} from '@ionic/angular/standalone';

import { AdminProductsService } from 'src/app/services/admin-products.service';
import { CreateUpdateCheeseRequest, AdminCheeseDto } from 'src/app/core/models/admin-cheese.model';

@Component({
  selector: 'app-admin-cheese-form',
  templateUrl: './admin-cheese-form.page.html',
  styleUrls: ['./admin-cheese-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonItem, IonLabel, IonInput, IonTextarea, IonToggle,
    IonSpinner, IonText,
    IonSelect, IonSelectOption
  ]
})
export class AdminCheeseFormPage implements OnInit {

  loading = false;
  saving = false;
  error: string | null = null;

  id: string | null = null;
  isEdit = false;

  cheeseTypes: Array<'SOFT' | 'SEMI_SOFT' | 'SEMI_HARD' | 'HARD' | 'BLUE' | 'FRESH'> = [
    'SOFT', 'SEMI_SOFT', 'SEMI_HARD', 'HARD', 'BLUE', 'FRESH'
  ];

  cheeseFlavors: Array<
    'CREAMY' | 'MILD' | 'STRONG' | 'SALTY' | 'SMOKY' | 'BUTTERY' | 'DAIRY' | 'EARTHY' | 'FRUITY'
  > = [
    'CREAMY',
    'MILD',
    'STRONG',
    'SALTY',
    'SMOKY',
    'BUTTERY',
    'DAIRY',
    'EARTHY',
    'FRUITY'
  ];

  form = this.fb.group({
    nameEn: ['', Validators.required],
    nameFr: ['', Validators.required],
    descriptionEn: [''],
    descriptionFr: [''],
    imageUrl: ['', Validators.required],
    origin: ['', Validators.required],

    type: ['SOFT' as any, Validators.required],
    flavors: [[] as string[]],

    intensity: [0, [Validators.required, Validators.min(0)]],
    price: [0, [Validators.required, Validators.min(0)]],
    available: [true]
  });

  constructor(
    private fb: FormBuilder,
    private productsService: AdminProductsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = id;
      this.isEdit = true;
      this.loadCheese(id);
    }
  }

  private loadCheese(id: string) {
    this.loading = true;
    this.error = null;

    this.productsService.getCheese(id).subscribe({
      next: (data: AdminCheeseDto) => {
        this.form.patchValue({
          nameEn: data.nameEn,
          nameFr: data.nameFr,
          descriptionEn: data.descriptionEn,
          descriptionFr: data.descriptionFr,
          imageUrl: data.imageUrl,
          origin: data.origin,
          type: (data.type as any) ?? 'SOFT',
          flavors: (data.flavors ?? []) as any,
          intensity: data.intensity,
          price: data.price,
          available: data.available
        });

        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load cheese';
        this.loading = false;
      }
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;

    const body: CreateUpdateCheeseRequest = {
      nameEn: v.nameEn!,
      nameFr: v.nameFr!,
      descriptionEn: v.descriptionEn ?? '',
      descriptionFr: v.descriptionFr ?? '',
      imageUrl: v.imageUrl!,
      origin: v.origin!,

      type: (v.type as any)!,
      flavors: (v.flavors ?? []) as any,

      intensity: Number(v.intensity ?? 0),
      price: Number(v.price ?? 0),
      available: !!v.available
    };

    this.saving = true;
    this.error = null;

    const req$ = this.isEdit && this.id
      ? this.productsService.updateCheese(this.id, body)
      : this.productsService.createCheese(body);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin-products']);
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to save cheese';
        this.saving = false;
      }
    });
  }
}
