import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, User } from '../models/user.model';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly apiUrl = 'http://localhost:1212/auth';
    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);

    private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
    public currentUser$ = this.currentUserSubject.asObservable();

    login(credentials: LoginRequest): Observable<AuthResponse> {
        console.log('AuthService: Attempting login for', credentials.email);
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
            tap({
                next: (response) => {
                    console.log('AuthService: Login success', response);
                    const token = response.token || response.accessToken;
                    let user = response.user;

                    // Support for flat structure if user property is missing
                    if (!user && response.role) {
                        user = {
                            id: response.id || 0,
                            email: response.email || credentials.email,
                            role: response.role as any,
                            active: true
                        };
                    }

                    if (token && user) {
                        console.log('AuthService: Normalized data', { token, user });
                        // Diagnostic alert
                        alert(`NORMALIZED DATA:\nToken: ${token.substring(0, 10)}...\nUser Role: ${user.role}\nEmail: ${user.email}`);

                        this.saveToken(token);
                        this.saveUser(user);
                        this.currentUserSubject.next(user);
                    } else {
                        const detail = `Token found: ${!!token}, User found: ${!!user}, Response: ${JSON.stringify(response)}`;
                        console.error('AuthService: Extraction failed.', detail);
                        alert(`EXTRACTION FAILED:\n${detail}`);
                        throw new Error('Invalid login response structure');
                    }
                },
                error: (err) => console.error('AuthService: Login HTTP error', err)
            })
        );
    }

    logout(): void {
        console.log('AuthService: Logging out');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    private saveToken(token: string): void {
        localStorage.setItem('token', token);
    }

    private saveUser(user: User): void {
        localStorage.setItem('user', JSON.stringify(user));
    }

    private getUserFromStorage(): User | null {
        const user = localStorage.getItem('user');
        if (!user) return null;

        try {
            const parsed = JSON.parse(user);
            if (parsed && typeof parsed === 'object' && 'role' in parsed) {
                return parsed;
            }
            console.warn('AuthService: Stored user data is invalid', parsed);
            return null;
        } catch (e) {
            console.error('AuthService: Could not parse stored user', e);
            localStorage.removeItem('user');
            return null;
        }
    }

    get currentUserValue(): User | null {
        return this.currentUserSubject.value;
    }

    isLoggedIn(): boolean {
        return !!this.getToken();
    }

    hasRole(role: string): boolean {
        const user = this.currentUserValue;
        if (!user) return false;

        const userRole = user.role.toUpperCase();
        const targetRole = role.toUpperCase();

        const normalize = (r: string) => r.startsWith('ROLE_') ? r.substring(5) : r;

        const normalizedUserRole = normalize(userRole);
        const normalizedTargetRole = normalize(targetRole);

        if (normalizedUserRole === normalizedTargetRole) return true;

        // Synonym handling for AGENT
        const agentSynonyms = ['AGENT', 'AGENT_BANCAIRE'];
        if (agentSynonyms.includes(normalizedUserRole) && agentSynonyms.includes(normalizedTargetRole)) {
            return true;
        }

        return false;
    }
}
