import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';

import {
  IonBackButton,
  IonButtons,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSpinner,
  IonText,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent
} from '@ionic/angular/standalone';

import { AdminCmsService } from 'src/app/services/admin-cms.service';
import { HomeCmsConfigDto } from 'src/app/core/models/home-cms.model';

@Component({
  selector: 'app-cms-home',
  templateUrl: './cms-home.page.html',
  styleUrls: ['./cms-home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonButton,
    IonContent,
    IonItem, IonLabel, IonInput, IonTextarea,
    IonSpinner, IonText,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent
  ]
})
export class CmsHomePage implements OnInit {

  loading = false;
  saving = false;
  error: string | null = null;

  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private cmsService: AdminCmsService
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      heroTitle: ['', Validators.required],
      heroSubtitle: ['', Validators.required],
      heroBackgroundImage: ['', Validators.required],
      promoMessage: [''],
      bannerTopText: [''],
      featuredProductIds: this.fb.array([])
    });

    this.load();
  }

  get featuredProductIds(): FormArray {
    return this.form.get('featuredProductIds') as FormArray;
  }

  addFeaturedId(value = '') {
    this.featuredProductIds.push(this.fb.control(value, Validators.required));
  }

  removeFeaturedId(index: number) {
    this.featuredProductIds.removeAt(index);
  }

  load() {
    this.loading = true;
    this.error = null;

    this.cmsService.getHomeConfig().subscribe({
      next: (data) => {
        this.patchForm(data);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to load CMS config';
        this.loading = false;
      }
    });
  }

  private patchForm(data: HomeCmsConfigDto) {
    this.form.patchValue({
      heroTitle: data.heroTitle ?? '',
      heroSubtitle: data.heroSubtitle ?? '',
      heroBackgroundImage: data.heroBackgroundImage ?? '',
      promoMessage: data.promoMessage ?? '',
      bannerTopText: data.bannerTopText ?? '',
    });

    this.featuredProductIds.clear();
    (data.featuredProductIds ?? []).forEach(id => this.addFeaturedId(id));
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const body: HomeCmsConfigDto = {
      heroTitle: this.form.value.heroTitle,
      heroSubtitle: this.form.value.heroSubtitle,
      heroBackgroundImage: this.form.value.heroBackgroundImage,
      promoMessage: this.form.value.promoMessage,
      bannerTopText: this.form.value.bannerTopText,
      featuredProductIds: this.featuredProductIds.value
    };

    this.saving = true;
    this.error = null;

    this.cmsService.updateHomeConfig(body).subscribe({
      next: (updated) => {
        this.patchForm(updated);
        this.saving = false;
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Failed to save CMS config';
        this.saving = false;
      }
    });
  }
}
