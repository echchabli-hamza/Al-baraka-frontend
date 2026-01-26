export interface Operation {
    id: number;
    type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
    amount: number;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    date: string;
    destinationAccount?: string;
    hasDocument: boolean;
    docId?: number;
}

export interface CreateOperationRequest {
    type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER';
    amount: number;
    destinationAccount?: string;
}

export interface OperationResponse extends Operation {
    message?: string;
}
