export interface User {
    id: number;
    email: string;
    role: 'ROLE_CLIENT' | 'ROLE_AGENT_BANCAIRE' | 'ROLE_ADMIN' | 'CLIENT' | 'AGENT_BANCAIRE' | 'ADMIN' | 'AGENT' | 'ROLE_AGENT';
    active: boolean;
}

export interface AuthResponse {
    token?: string;
    accessToken?: string;
    user?: User;
    role?: string;
    email?: string;
    id?: number;
}

export interface LoginRequest {
    email: string;
    password: string;
}
