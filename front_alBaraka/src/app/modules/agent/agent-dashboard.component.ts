import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OperationService } from '../../core/services/operation.service';
import { Operation } from '../../core/models/operation.model';

@Component({
    selector: 'app-agent-dashboard',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="p-6 max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-3xl font-bold text-primary-navy">Pending Operations <span class="text-gray-400 font-light">| Banking Agent</span></h1>
        <div class="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-bold">
          {{ pendingCount }} Operations Awaiting Review
        </div>
      </div>

      <div class="glass-card overflow-hidden bg-white/95">
        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
              <tr>
                <th class="px-6 py-4">Client ID</th>
                <th class="px-6 py-4">Type</th>
                <th class="px-6 py-4">Amount</th>
                <th class="px-6 py-4">Document</th>
                <th class="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              <tr *ngFor="let op of pendingOperations" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 text-sm font-medium text-gray-700">#OP-{{ op.id }}</td>
                <td class="px-6 py-4">
                  <span class="font-bold text-primary-navy italic">{{ op.type }}</span>
                </td>
                <td class="px-6 py-4 font-bold text-primary-navy">
                  {{ op.amount | number:'1.2-2' }} DH
                </td>
                <td class="px-6 py-4">
                  <button *ngIf="op.hasDocument" (click)="downloadDoc(op.id)" class="text-blue-600 hover:text-blue-800 flex items-center italic text-sm font-bold">
                    <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/></svg>
                    View Document
                  </button>
                  <span *ngIf="!op.hasDocument" class="text-gray-400 italic text-xs">No justification</span>
                </td>
                <td class="px-6 py-4 flex space-x-3">
                  <button (click)="approve(op.id)" class="px-4 py-2 bg-green-600 text-white rounded-md text-xs font-bold hover:bg-green-700 transition shadow-sm">
                    APPROVE
                  </button>
                  <button (click)="reject(op.id)" class="px-4 py-2 bg-red-600 text-white rounded-md text-xs font-bold hover:bg-red-700 transition shadow-sm">
                    REJECT
                  </button>
                </td>
              </tr>
              <tr *ngIf="pendingOperations.length === 0">
                <td colspan="5" class="px-6 py-10 text-center text-gray-400 font-medium italic">
                  Queue is clear. No pending operations to review.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AgentDashboardComponent implements OnInit {
    private operationService = inject(OperationService);
    pendingOperations: Operation[] = [];

    get pendingCount() {
        return this.pendingOperations.length;
    }

    ngOnInit() {
        this.loadPending();
    }

    loadPending() {
        // For agent, we might need a specific endpoint or filter common list
        // Assuming getClientOperations for simplicity or if the backend endpoint is generic
        this.operationService.getClientOperations().subscribe({
            next: (data) => this.pendingOperations = data.filter(op => op.status === 'PENDING'),
            error: (err) => console.error('Error loading pending operations', err)
        });
    }

    approve(id: number) {
        if (confirm('Are you sure you want to APPROVE this operation?')) {
            this.operationService.approveOperation(id).subscribe({
                next: () => this.loadPending(),
                error: (err) => alert('Approval failed.')
            });
        }
    }

    reject(id: number) {
        if (confirm('Are you sure you want to REJECT this operation?')) {
            this.operationService.rejectOperation(id).subscribe({
                next: () => this.loadPending(),
                error: (err) => alert('Rejection failed.')
            });
        }
    }

    downloadDoc(id: number) {
        this.operationService.agentDownloadDocument(id).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `agent_review_op_${id}.pdf`;
                link.click();
            }
        });
    }
}
