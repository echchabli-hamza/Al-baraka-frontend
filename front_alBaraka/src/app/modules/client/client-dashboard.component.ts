import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OperationService } from '../../core/services/operation.service';
import { Operation } from '../../core/models/operation.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6 max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-primary-navy">Client Dashboard</h1>
        <div class="flex space-x-4">
          <button routerLink="/client/operations/new" class="btn-primary">New Operation</button>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div class="glass-card p-6 border-l-4 border-primary-gold bg-white/90">
          <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Current Balance</p>
          <p class="text-3xl font-bold text-primary-navy mt-1">45,230.00 DH</p>
        </div>
        <div class="glass-card p-6 border-l-4 border-green-500 bg-white/90">
          <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Credit</p>
          <p class="text-3xl font-bold text-green-600 mt-1">+12,500.00 DH</p>
        </div>
        <div class="glass-card p-6 border-l-4 border-red-500 bg-white/90">
          <p class="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Debit</p>
          <p class="text-3xl font-bold text-red-600 mt-1">-5,300.00 DH</p>
        </div>
      </div>

      <!-- Recent Operations -->
      <div class="glass-card overflow-hidden bg-white/95">
        <div class="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 class="text-xl font-semibold text-primary-navy">Recent Operations</h2>
          <span class="text-sm text-gray-500">Last 10 transactions</span>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
              <tr>
                <th class="px-6 py-4">Date</th>
                <th class="px-6 py-4">Type</th>
                <th class="px-6 py-4">Amount</th>
                <th class="px-6 py-4">Status</th>
                <th class="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr *ngFor="let op of operations" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 text-sm text-gray-600">{{ op.date | date:'mediumDate' }}</td>
                <td class="px-6 py-4">
                  <span class="font-medium text-primary-navy">{{ op.type }}</span>
                </td>
                <td class="px-6 py-4 font-bold" [ngClass]="op.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'">
                  {{ op.type === 'DEPOSIT' ? '+' : '-' }}{{ op.amount | number:'1.2-2' }} DH
                </td>
                <td class="px-6 py-4">
                  <span [ngClass]="{
                    'bg-yellow-100 text-yellow-700': op.status === 'PENDING',
                    'bg-green-100 text-green-700': op.status === 'APPROVED',
                    'bg-red-100 text-red-700': op.status === 'REJECTED'
                  }" class="px-3 py-1 rounded-full text-xs font-bold uppercase">
                    {{ op.status }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <a [routerLink]="['/client/operations', op.id]" class="text-accent-blue hover:underline text-sm font-medium italic">Details</a>
                </td>
              </tr>
              <tr *ngIf="operations.length === 0">
                <td colspan="5" class="px-6 py-10 text-center text-gray-500">No operations found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ClientDashboardComponent implements OnInit {
  private operationService = inject(OperationService);
  private cdr = inject(ChangeDetectorRef);
  operations: Operation[] = [];

  ngOnInit() {
    this.operationService.getClientOperations().subscribe({
      next: (data: any) => {
        console.log('Received operations:', data);
        let rawOperations: any[] = [];

        if (Array.isArray(data)) {
          rawOperations = data;
        } else if (data && Array.isArray(data.content)) {
          // Handle Spring Data Page structure
          rawOperations = data.content;
        } else if (data && Array.isArray(data.operations)) {
          // Handle custom wrapper containing 'operations'
          rawOperations = data.operations;
        } else {
          console.warn('Unexpected data format:', data);
          this.operations = [];
          return;
        }

        // Map API response to Operation model
        this.operations = rawOperations.map(op => ({
          ...op,
          date: op.createdAt || op.date, // Map createdAt to date
          destinationAccount: op.DestinationAccountNumber || op.destinationAccount,
          hasDocument: op.HasDocument || op.hasDocument,
          amount: op.amount,
          type: op.type,
          status: op.status,
          id: op.id
        }));

        console.log('Mapped operations:', this.operations);
        // Force change detection
        this.cdr.detectChanges();
        // DEBUG: Alert to confirm code update
        alert(`Loaded ${this.operations.length} operations. First date: ${this.operations[0]?.date}`);
      },
      error: (err) => console.error('Error fetching operations', err)
    });
  }
}
