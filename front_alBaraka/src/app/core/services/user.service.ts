import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';

export interface RegisterRequest {
    email: string;
    password: string;
    active: boolean;
    role: 'CLIENT' | 'AGENT_BANCAIRE' | 'ADMIN';
}

@Injectable({
    providedIn: 'root',
})
export class UserService {
    private readonly adminUrl = 'http://localhost:1212/api/admin/users';
    private readonly http = inject(HttpClient);

    getUsers(): Observable<User[]> {
        return this.http.get<User[]>(this.adminUrl);
    }

    getUserById(id: number): Observable<User> {
        return this.http.get<User>(`${this.adminUrl}/${id}`);
    }

    createUser(request: RegisterRequest): Observable<User> {
        return this.http.post<User>(this.adminUrl, request);
    }

    updateUser(id: number, user: User): Observable<User> {
        return this.http.put<User>(`${this.adminUrl}/${id}`, user);
    }

    deactivateUser(id: number): Observable<string> {
        return this.http.delete<string>(`${this.adminUrl}/${id}`, { responseType: 'text' as 'json' });
    }
}
