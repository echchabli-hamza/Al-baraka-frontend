import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OperationService } from '../../core/services/operation.service';
import { Router, RouterLink } from '@angular/router';

@Component({
    selector: 'app-new-operation',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    template: `
    <div class="p-6 max-w-2xl mx-auto">
      <div class="mb-8">
        <a routerLink="/client/dashboard" class="text-sm text-gray-500 hover:text-primary-navy transition-colors flex items-center mb-4">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back to Dashboard
        </a>
        <h1 class="text-3xl font-bold text-primary-navy">New Banking Operation</h1>
      </div>

      <div class="glass-card p-8 bg-white/95">
        <form [formGroup]="operationForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Operation Type</label>
            <div class="grid grid-cols-3 gap-4">
              <button 
                type="button" 
                (click)="setType('DEPOSIT')"
                [class.ring-2]="operationForm.get('type')?.value === 'DEPOSIT'"
                class="p-4 border rounded-lg text-center transition-all hover:bg-gray-50 flex flex-col items-center"
                [class.border-primary-gold]="operationForm.get('type')?.value === 'DEPOSIT'"
              >
                <div class="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
                </div>
                <span class="text-sm font-semibold">Deposit</span>
              </button>
              
              <button 
                type="button" 
                (click)="setType('WITHDRAWAL')"
                [class.ring-2]="operationForm.get('type')?.value === 'WITHDRAWAL'"
                class="p-4 border rounded-lg text-center transition-all hover:bg-gray-50 flex flex-col items-center"
                [class.border-primary-gold]="operationForm.get('type')?.value === 'WITHDRAWAL'"
              >
                <div class="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-2">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>
                </div>
                <span class="text-sm font-semibold">Withdrawal</span>
              </button>

              <button 
                type="button" 
                (click)="setType('TRANSFER')"
                [class.ring-2]="operationForm.get('type')?.value === 'TRANSFER'"
                class="p-4 border rounded-lg text-center transition-all hover:bg-gray-50 flex flex-col items-center"
                [class.border-primary-gold]="operationForm.get('type')?.value === 'TRANSFER'"
              >
                <div class="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"/></svg>
                </div>
                <span class="text-sm font-semibold">Transfer</span>
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Amount (DH)</label>
            <input 
              type="number" 
              formControlName="amount" 
              class="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-gold focus:border-transparent outline-none text-xl font-bold"
              placeholder="0.00"
            >
            <p *ngIf="(operationForm.get('amount')?.value ?? 0) > 10000" class="mt-2 text-sm text-amber-600 flex items-center font-medium italic">
              <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
              Amounts over 10,000 DH require a supporting document for validation.
            </p>
          </div>

          <div *ngIf="operationForm.get('type')?.value === 'TRANSFER'">
            <label class="block text-sm font-medium text-gray-700 mb-1">Destination Account Number</label>
            <input 
              type="text" 
              formControlName="destinationAccount" 
              class="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-gold focus:border-transparent outline-none"
              placeholder="RIB / Account Number"
            >
          </div>

          <div *ngIf="errorMessage" class="bg-red-50 text-red-600 p-4 rounded-md text-sm">
            {{ errorMessage }}
          </div>

          <button 
            type="submit" 
            [disabled]="operationForm.invalid || isLoading"
            class="w-full btn-primary py-4 font-bold text-lg shadow-xl disabled:opacity-50"
          >
            {{ isLoading ? 'Processing...' : 'Confirm Operation' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class NewOperationComponent {
    private fb = inject(FormBuilder);
    private operationService = inject(OperationService);
    private router = inject(Router);

    operationForm = this.fb.group({
        type: ['', Validators.required],
        amount: [null, [Validators.required, Validators.min(0.01)]],
        destinationAccount: ['']
    });

    isLoading = false;
    errorMessage = '';

    setType(type: string) {
        this.operationForm.patchValue({ type });
        if (type !== 'TRANSFER') {
            this.operationForm.get('destinationAccount')?.clearValidators();
        } else {
            this.operationForm.get('destinationAccount')?.setValidators([Validators.required]);
        }
        this.operationForm.get('destinationAccount')?.updateValueAndValidity();
    }

    onSubmit() {
        if (this.operationForm.valid) {
            this.isLoading = true;
            this.operationService.createOperation(this.operationForm.value as any).subscribe({
                next: (response) => {
                    this.router.navigate(['/client/operations', response.id]);
                },
                error: (err) => {
                    this.isLoading = false;
                    this.errorMessage = 'An error occurred while creating the operation.';
                }
            });
        }
    }
}
