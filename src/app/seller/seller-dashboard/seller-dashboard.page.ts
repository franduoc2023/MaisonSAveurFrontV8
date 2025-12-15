import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import {
  IonHeader, IonToolbar, IonTitle,
  IonList, IonItem, IonLabel, IonContent
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-seller-dashboard',
  templateUrl: './seller-dashboard.page.html',
  styleUrls: ['./seller-dashboard.page.scss'],
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    IonHeader, IonToolbar, IonTitle,
    IonList, IonItem, IonLabel
  ]
})
export class SellerDashboardPage {}
