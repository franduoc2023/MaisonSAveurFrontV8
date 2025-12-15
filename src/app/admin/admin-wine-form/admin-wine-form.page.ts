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
import { CreateUpdateWineRequest, AdminWineDto } from 'src/app/core/models/admin-wine.model';

@Component({
  selector: 'app-admin-wine-form',
  templateUrl: './admin-wine-form.page.html',
  styleUrls: ['./admin-wine-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonContent,
    IonItem, IonLabel, IonInput, IonTextarea, IonToggle,
    IonSpinner, IonText,
    IonSelect, IonSelectOption
  ]
})
export class AdminWineFormPage implements OnInit {

  loading = false;
  saving = false;
  error: string | null = null;

  id: string | null = null;
  isEdit = false;

  wineTypes: Array<'RED' | 'SPARKLING' | 'ROSE' | 'WHITE'> = [
    'RED', 'SPARKLING', 'ROSE', 'WHITE'
  ];

  wineFlavors: Array<
    'OAKY' | 'FLORAL' | 'FRUITY' | 'ACIDIC' | 'MINERAL' | 'DRY' |
    'SOFT_TANNINS' | 'SWEET' | 'HIGH_TANNINS' | 'MEDIUM_TANNINS'
  > = [
    'OAKY',
    'FLORAL',
    'FRUITY',
    'ACIDIC',
    'MINERAL',
    'DRY',
    'SOFT_TANNINS',
    'SWEET',
    'HIGH_TANNINS',
    'MEDIUM_TANNINS'
  ];

  form = this.fb.group({
    nameEn: ['', Validators.required],
    nameFr: ['', Validators.required],
    descriptionEn: [''],
    descriptionFr: [''],
    imageUrl: ['', Validators.required],
    origin: ['', Validators.required],
    grape: ['', Validators.required],

    type: ['RED' as any, Validators.required],
    flavors: [[] as string[]],

    sweetnessLevel: [0, [Validators.required, Validators.min(0)]],
    body: [0, [Validators.required, Validators.min(0)]],

    price: [0, [Validators.required, Validators.min(0)]],
    available: [true],

    alcoholPercentage: [null as number | null],
    servingTemperature: ['']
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
      this.loadWine(id);
    }
  }

  private loadWine(id: string) {
    this.loading = true;
    this.error = null;

    this.productsService.getWine(id).subscribe({
      next: (data: AdminWineDto) => {
        this.form.patchValue({
          nameEn: data.nameEn,
          nameFr: data.nameFr,
          descriptionEn: data.descriptionEn,
          descriptionFr: data.descriptionFr,
          imageUrl: data.imageUrl,
          origin: data.origin,
          grape: data.grape,
          type: (data.type as any) ?? 'RED',
          flavors: (data.flavors ?? []) as any,
          sweetnessLevel: data.sweetnessLevel,
          body: data.body,
          price: data.price,
          available: data.available,
          alcoholPercentage: data.alcoholPercentage ?? null,
          servingTemperature: data.servingTemperature ?? ''
        });

        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load wine';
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

    const body: CreateUpdateWineRequest = {
      nameEn: v.nameEn!,
      nameFr: v.nameFr!,
      descriptionEn: v.descriptionEn ?? '',
      descriptionFr: v.descriptionFr ?? '',
      imageUrl: v.imageUrl!,
      origin: v.origin!,
      grape: v.grape!,

      type: (v.type as any)!,
      flavors: (v.flavors ?? []) as any,

      sweetnessLevel: Number(v.sweetnessLevel ?? 0),
      body: Number(v.body ?? 0),

      price: Number(v.price ?? 0),
      available: !!v.available,

      alcoholPercentage: v.alcoholPercentage ?? undefined,
      servingTemperature: (v.servingTemperature ?? '').trim() || undefined
    };

    this.saving = true;
    this.error = null;

    const req$ = this.isEdit && this.id
      ? this.productsService.updateWine(this.id, body)
      : this.productsService.createWine(body);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/admin-products']);
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to save wine';
        this.saving = false;
      }
    });
  }
}
