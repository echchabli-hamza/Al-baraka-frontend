import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService, RegisterRequest } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="p-6 max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-primary-navy">User Management <span class="text-gray-400 font-light">| Administrator</span></h1>
        <button (click)="showCreateModal = true" class="btn-primary">Add New User</button>
      </div>

      <div class="glass-card overflow-hidden bg-white/95">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
              <tr>
                <th class="px-6 py-4">ID</th>
                <th class="px-6 py-4">Email</th>
                <th class="px-6 py-4">Role</th>
                <th class="px-6 py-4">Status</th>
                <th class="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr *ngFor="let user of users" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 text-sm font-medium text-gray-700">#USR-{{ user.id }}</td>
                <td class="px-6 py-4 text-primary-navy font-semibold">{{ user.email }}</td>
                <td class="px-6 py-4">
                  <span class="text-sm px-2 py-1 bg-gray-100 rounded font-mono font-bold text-gray-600">{{ user.role }}</span>
                </td>
                <td class="px-6 py-4">
                  <span [ngClass]="user.active ? 'text-green-600' : 'text-red-500'" class="flex items-center text-xs font-bold uppercase">
                    <span [ngClass]="user.active ? 'bg-green-600' : 'bg-red-500'" class="w-2 h-2 rounded-full mr-2"></span>
                    {{ user.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <button 
                    *ngIf="user.active" 
                    (click)="deactivate(user.id)" 
                    class="text-red-600 hover:text-red-800 text-sm font-bold underline italic transition-colors"
                  >
                    Deactivate
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Create User Modal (Simplified) -->
      <div *ngIf="showCreateModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
          <div class="bg-primary-navy p-6 text-white flex justify-between items-center">
            <h2 class="text-xl font-bold">Register New Account</h2>
            <button (click)="showCreateModal = false" class="text-gray-400 hover:text-white">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          
          <form [formGroup]="userForm" (ngSubmit)="onCreateUser()" class="p-8 space-y-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" formControlName="email" class="w-full px-4 py-2 border rounded-md outline-none focus:ring-2 focus:ring-primary-gold" placeholder="user@albaraka.com">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Initial Password</label>
              <input type="password" formControlName="password" class="w-full px-4 py-2 border rounded-md outline-none focus:ring-2 focus:ring-primary-gold" placeholder="••••••••">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Assigned Role</label>
              <select formControlName="role" class="w-full px-4 py-2 border rounded-md outline-none focus:ring-2 focus:ring-primary-gold">
                <option value="CLIENT">CLIENT</option>
                <option value="AGENT_BANCAIRE">AGENT BANCAIRE</option>
                <option value="ADMIN">ADMINISTRATOR</option>
              </select>
            </div>

            <div class="flex justify-end space-x-4 pt-4">
              <button type="button" (click)="showCreateModal = false" class="px-6 py-2 text-gray-500 font-medium italic">Cancel</button>
              <button type="submit" [disabled]="userForm.invalid" class="btn-primary px-8">Create User</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  users: User[] = [];
  showCreateModal = false;

  userForm = this.fb.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['CLIENT', Validators.required],
    active: [true]
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (data) => this.users = data,
      error: (err) => console.error('Error loading users', err)
    });
  }

  onCreateUser() {
    if (this.userForm.valid) {
      this.userService.createUser(this.userForm.value as RegisterRequest).subscribe({
        next: () => {
          this.showCreateModal = false;
          this.userForm.reset({ role: 'CLIENT', active: true });
          this.loadUsers();
        },
        error: (err) => alert('Failed to create user.')
      });
    }
  }

  deactivate(id: number) {
    if (confirm('Are you sure you want to de-activate this user?')) {
      this.userService.deactivateUser(id).subscribe({
        next: () => this.loadUsers(),
        error: (err) => alert('Deactivation failed.')
      });
    }
  }
}
