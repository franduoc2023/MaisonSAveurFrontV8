import { IonicModule } from '@ionic/angular';
import { RouterModule, RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { Component, inject } from '@angular/core';
import { NgIf, AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-nav',
  standalone: true,
  templateUrl: './nav.component.html',
  styleUrls: ['./nav.component.scss'],
  imports: [IonicModule, RouterModule, NgIf, RouterLink, AsyncPipe],
})
export class NavComponent {
  auth = inject(AuthService);

  showMenu = false;

  toggleMenu(event: MouseEvent) {
    event.stopPropagation();
    this.showMenu = !this.showMenu;
  }

  onMouseLeaveMenu() {
    this.showMenu = false;
  }
}
