import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../shared/backend';

@Injectable({ providedIn: 'root' })
export class UserService {
  private baseUrl = `${API_URL}/users`;

  constructor(private http: HttpClient) {}

  deleteUser(userId: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${userId}`);
  }
}
