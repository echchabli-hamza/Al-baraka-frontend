import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="bg-primary-navy text-white p-4 flex justify-between items-center shadow-lg">
      <div class="flex items-center space-x-4">
        <span class="text-xl font-bold text-primary-gold">Al Baraka Digital</span>
      </div>
      
      <div class="flex items-center space-x-6" *ngIf="authService.currentUser$ | async as user">
        <a routerLink="/client/dashboard" routerLinkActive="text-primary-gold" class="hover:text-primary-gold" *ngIf="authService.hasRole('CLIENT')">Dashboard</a>
        <a routerLink="/agent/operations" routerLinkActive="text-primary-gold" class="hover:text-primary-gold" *ngIf="authService.hasRole('AGENT_BANCAIRE')">Validate Operations</a>
        <a routerLink="/admin/users" routerLinkActive="text-primary-gold" class="hover:text-primary-gold" *ngIf="authService.hasRole('ADMIN')">Manage Users</a>
        
        <div class="flex items-center space-x-3 border-l pl-6 border-gray-600">
          <span class="text-sm italic text-gray-300">{{ user.email }}</span>
          <button (click)="logout()" class="btn-gold text-xs">Logout</button>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  authService = inject(AuthService);

  logout() {
    this.authService.logout();
  }
}
