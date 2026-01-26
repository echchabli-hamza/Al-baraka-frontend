import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Operation, CreateOperationRequest, OperationResponse } from '../models/operation.model';

@Injectable({
    providedIn: 'root',
})
export class OperationService {
    private readonly clientUrl = 'http://localhost:1212/api/client/operations';
    private readonly agentUrl = 'http://localhost:1212/api/agent/operations';
    private readonly http = inject(HttpClient);

    // Client Methods
    createOperation(request: CreateOperationRequest): Observable<OperationResponse> {
        return this.http.post<OperationResponse>(this.clientUrl, request);
    }

    getClientOperations(): Observable<Operation[]> {
        return this.http.get<Operation[]>(this.clientUrl);
    }

    getOperationById(id: number): Observable<OperationResponse> {
        return this.http.get<OperationResponse>(`${this.clientUrl}/${id}`);
    }

    uploadDocument(id: number, file: File): Observable<string> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<string>(`${this.clientUrl}/${id}/document`, formData, { responseType: 'text' as 'json' });
    }

    downloadDocument(id: number): Observable<Blob> {
        return this.http.get(`${this.clientUrl}/document/${id}/`, { responseType: 'blob' });
    }

    // Agent Methods
    approveOperation(id: number): Observable<string> {
        return this.http.put<string>(`${this.agentUrl}/${id}/approve`, {}, { responseType: 'text' as 'json' });
    }

    rejectOperation(id: number): Observable<string> {
        return this.http.put<string>(`${this.agentUrl}/${id}/reject`, {}, { responseType: 'text' as 'json' });
    }

    agentDownloadDocument(id: number): Observable<Blob> {
        return this.http.get(`${this.agentUrl}/${id}`, { responseType: 'blob' });
    }
}
