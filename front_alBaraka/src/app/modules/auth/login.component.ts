import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-secondary-slate px-4">
      <div class="glass-card w-full max-w-md p-8 bg-white/80">
        <div class="text-center mb-10">
          <h1 class="text-3xl font-bold text-primary-navy mb-2">Welcome Back</h1>
          <p class="text-gray-500">Login to your Al Baraka Digital account</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              formControlName="email" 
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-gold focus:border-transparent outline-none transition-all"
              placeholder="name@example.com"
            >
            <div *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.invalid" class="text-red-500 text-xs mt-1">
              Please enter an email address.
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              formControlName="password" 
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-gold focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
            >
            <div *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.invalid" class="text-red-500 text-xs mt-1">
              Password is required.
            </div>
          </div>

          <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-3 rounded-md text-sm text-center">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            [disabled]="loginForm.invalid || isLoading"
            class="w-full btn-primary py-3 font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span *ngIf="!isLoading">Secure Login</span>
            <span *ngIf="isLoading" class="flex items-center justify-center">
              <svg class="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          </button>
        </form>

        <div class="mt-8 text-center text-sm text-gray-500">
          <p>© 2024 Al Baraka Digital Banking. All rights reserved.</p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  isLoading = false;
  errorMessage = '';

  onSubmit() {
    if (this.loginForm.valid) {
      console.log('LoginComponent: Submit form', this.loginForm.value);
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.login(this.loginForm.value as any).subscribe({
        next: (response) => {
          console.log('LoginComponent: Login successful, response:', response);
          const role = response.user?.role || response.role;
          if (role) {
            this.redirectBasedOnRole(role);
          } else {
            console.error('LoginComponent: Role not found in response', response);
            this.isLoading = false;
            this.errorMessage = 'Login succeeded but role is missing. Contact admin.';
          }
        },
        error: (err) => {
          console.error('LoginComponent: Login failed', err);
          this.isLoading = false;
          this.errorMessage = err.message || 'Invalid email or password. Please try again.';
        }
      });
    }
  }

  private redirectBasedOnRole(role: string) {
    console.log('LoginComponent: Redirecting based on role:', role);
    switch (role) {
      case 'ADMIN':
      case 'ROLE_ADMIN':
        this.router.navigate(['/admin/users']).then(success => {
          if (!success) console.error('LoginComponent: Navigation to /admin/users failed');
        });
        break;
      case 'AGENT_BANCAIRE':
      case 'ROLE_AGENT_BANCAIRE':
      case 'AGENT':
      case 'ROLE_AGENT':
        this.router.navigate(['/agent/operations']).then(success => {
          if (!success) console.error('LoginComponent: Navigation to /agent/operations failed');
        });
        break;
      case 'CLIENT':
      case 'ROLE_CLIENT':
        this.router.navigate(['/client/dashboard']).then(success => {
          if (!success) console.error('LoginComponent: Navigation to /client/dashboard failed');
        });
        break;
      default:
        console.warn('LoginComponent: Unknown role, falling back to client dashboard', role);
        this.router.navigate(['/client/dashboard']);
        break;
    }
  }
}
