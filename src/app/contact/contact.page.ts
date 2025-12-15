import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonCard,
  IonButton,
  IonIcon,
  IonItem,
  IonInput,
  IonTextarea,
} from '@ionic/angular/standalone';

import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

import emailjs from '@emailjs/browser';
import { environment } from 'src/environments/environment';

@Component({
  standalone: true,
  selector: 'app-contact',
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss'],
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,

    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,

    IonCard,
    IonButton,
    IonIcon,
    IonItem,
    IonInput,
    IonTextarea,
  ],
})
export class ContactPage {
  private readonly serviceId = environment.emailjs.serviceId;
  private readonly templateId = environment.emailjs.templateId;
  private readonly publicKey = environment.emailjs.publicKey;

  contactForm = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    subject: [''],
    message: ['', [Validators.required, Validators.minLength(5)]],
  });

  isSending = false;
  sendOk = false;
  sendError = false;
  errorMsg = '';

  constructor(private fb: FormBuilder) {
    emailjs.init(this.publicKey);
  }

  get fullNameControl() { return this.contactForm.get('fullName'); }
  get emailControl() { return this.contactForm.get('email'); }
  get subjectControl() { return this.contactForm.get('subject'); }
  get messageControl() { return this.contactForm.get('message'); }

  onSubmit(): void {
    this.sendOk = false;
    this.sendError = false;
    this.errorMsg = '';

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.isSending = true;

    const { fullName, email, subject, message } = this.contactForm.value;
    const templateParams = {
      from_name: fullName ?? '',
      from_email: email ?? '',
      subject: subject ?? '(No subject)',
      message: message ?? '',
    };

    emailjs
      .send(this.serviceId, this.templateId, templateParams)
      .then(() => {
        this.isSending = false;
        this.sendOk = true;
        this.sendError = false;
        this.contactForm.reset();
      })
      .catch((err) => {
        this.isSending = false;
        this.sendOk = false;
        this.sendError = true;

        this.errorMsg = String(err?.text || err?.message || 'Unknown error');
        console.error('EmailJS error:', err);
      });
  }
}
