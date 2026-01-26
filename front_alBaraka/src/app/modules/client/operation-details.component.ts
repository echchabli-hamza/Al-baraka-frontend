import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OperationService } from '../../core/services/operation.service';
import { OperationResponse } from '../../core/models/operation.model';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-operation-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="p-6 max-w-3xl mx-auto" *ngIf="operation">
      <div class="mb-8 flex justify-between items-center">
        <div>
          <a routerLink="/client/dashboard" class="text-sm text-gray-500 hover:text-primary-navy transition-colors flex items-center mb-2">
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            Back to Dashboard
          </a>
          <h1 class="text-3xl font-bold text-primary-navy">Operation #{{ operation.id }}</h1>
        </div>
        <span [ngClass]="{
          'bg-yellow-100 text-yellow-700': operation.status === 'PENDING',
          'bg-green-100 text-green-700': operation.status === 'APPROVED',
          'bg-red-100 text-red-700': operation.status === 'REJECTED'
        }" class="px-4 py-2 rounded-full text-sm font-bold uppercase ring-1 ring-inset">
          {{ operation.status }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="glass-card p-6 bg-white/95 col-span-2">
          <h2 class="text-lg font-semibold text-primary-navy mb-4 border-b pb-2">Technical Details</h2>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <p class="text-sm text-gray-500 uppercase font-medium">Type</p>
              <p class="text-lg font-bold text-primary-navy">{{ operation.type }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500 uppercase font-medium">Date</p>
              <p class="text-lg text-primary-navy italic">{{ operation.date | date:'medium' }}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500 uppercase font-medium">Amount</p>
              <p class="text-2xl font-bold text-primary-navy">{{ operation.amount | number:'1.2-2' }} DH</p>
            </div>
            <div *ngIf="operation.destinationAccount">
              <p class="text-sm text-gray-500 uppercase font-medium">Destination Account</p>
              <p class="text-lg text-primary-navy font-mono">{{ operation.destinationAccount }}</p>
            </div>
          </div>
        </div>

        <!-- Document Section -->
        <div class="glass-card p-6 bg-white/95 col-span-2" *ngIf="operation.status === 'PENDING' || operation.hasDocument">
          <h2 class="text-lg font-semibold text-primary-navy mb-4 border-b pb-2">Supporting Documentation</h2>
          
          <div *ngIf="operation.hasDocument" class="bg-blue-50 p-4 rounded-lg flex justify-between items-center">
            <div class="flex items-center">
              <svg class="w-8 h-8 text-blue-600 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>
              <div>
                <p class="font-semibold text-blue-900">Document Uploaded</p>
                <p class="text-xs text-blue-700 italic">Document ID: {{ operation.docId }}</p>
              </div>
            </div>
            <button (click)="downloadDoc()" class="text-blue-600 hover:text-blue-800 font-bold underline text-sm">Download PDF</button>
          </div>

          <div *ngIf="!operation.hasDocument && operation.status === 'PENDING'" class="space-y-4">
            <div class="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <p class="text-sm text-amber-800">
                <span class="font-bold">Attention:</span> This operation is <span class="font-bold italic">PENDING</span>. You must upload a supporting document (PDF) for bank validation.
              </p>
            </div>
            
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-gold transition-colors">
              <input type="file" (change)="onFileSelected($event)" accept=".pdf" class="hidden" #fileInput>
              <div *ngIf="!selectedFile">
                <svg class="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
                <p class="text-sm text-gray-600 mb-4">Click to select a document or drag it here</p>
                <button (click)="fileInput.click()" class="btn-gold text-sm">Select PDF</button>
              </div>
              <div *ngIf="selectedFile">
                <p class="text-indigo-600 font-bold mb-4">{{ selectedFile.name }}</p>
                <div class="flex justify-center space-x-3">
                  <button (click)="selectedFile = null" class="text-gray-500 text-sm italic">Cancel</button>
                  <button (click)="uploadFile()" [disabled]="uploading" class="btn-primary text-sm shadow-md">
                    {{ uploading ? 'Uploading...' : 'Confirm Upload' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class OperationDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private operationService = inject(OperationService);
  private cdr = inject(ChangeDetectorRef);

  operation: OperationResponse | null = null;
  selectedFile: File | null = null;
  uploading = false;

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOperation(+id);
    }
  }

  loadOperation(id: number) {
    this.operationService.getOperationById(id).subscribe({
      next: (data: any) => {
        console.log('Received operation details:', data);
        let rawOperation: any = data;

        // Handle potential wrappers (though getById usually returns single object)
        if (data && data.operation) {
          rawOperation = data.operation;
        } else if (Array.isArray(data)) {
          // Fallback if array returned
          rawOperation = data[0];
        }

        if (rawOperation) {
          this.operation = {
            ...rawOperation,
            date: rawOperation.createdAt || rawOperation.date,
            destinationAccount: rawOperation.DestinationAccountNumber || rawOperation.destinationAccount,
            hasDocument: rawOperation.HasDocument || rawOperation.hasDocument,
            amount: rawOperation.amount,
            type: rawOperation.type,
            status: rawOperation.status,
            id: rawOperation.id,
            docId: rawOperation.docId
          };
          console.log('Mapped operation details:', this.operation);
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Error fetching operation', err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      this.selectedFile = file;
    } else {
      alert('Only PDF files are allowed');
    }
  }

  uploadFile() {
    if (this.selectedFile && this.operation) {
      this.uploading = true;
      this.operationService.uploadDocument(this.operation.id, this.selectedFile).subscribe({
        next: () => {
          this.uploading = false;
          this.selectedFile = null;
          this.loadOperation(this.operation!.id);
        },
        error: (err) => {
          this.uploading = false;
          alert('Upload failed. Please try again.');
        }
      });
    }
  }

  downloadDoc() {
    if (this.operation?.id) {
      this.operationService.downloadDocument(this.operation.id).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `operation_${this.operation?.id}_doc.pdf`;
          link.click();
        }
      });
    }
  }
}
