import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_URL } from '../../shared/backend';

export interface Product {
  _id: string;
  name: string;
  farmerId: { _id: string; username: string; email: string } | null; // null once the farmer is deleted
  category?: string;
  quantity?: number;
  unit?: string;
  price?: number;
  variety?: string;
  certifications: string[];
  storage?: string;
  harvestStart?: string;
  harvestEnd?: string;
  images: string[];
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ProductDataService {
  private baseUrl = `${API_URL}/products`;

  constructor(private http: HttpClient) {}

  getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  setStatus(id: string, status: 'approved' | 'flagged'): Observable<unknown> {
    const action = status === 'approved' ? 'approve' : 'flag';
    return this.http.patch(`${this.baseUrl}/${id}/${action}`, {});
  }

  deleteProduct(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  getCategories(): Observable<string[]> {
    return this.http
      .get<{ categories: string[] }>(`${API_URL}/product-options`)
      .pipe(map(options => options.categories));
  }
}
