import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { Reservation, ReservationRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly url = `${environment.apiUrl}/reservations`;
  constructor(private readonly http: HttpClient) {}
  mine(): Observable<Reservation[]> { return this.http.get<Reservation[]>(`${this.url}/me`); }
  all(): Observable<Reservation[]> { return this.http.get<Reservation[]>(this.url); }
  create(request: ReservationRequest): Observable<Reservation> { return this.http.post<Reservation>(this.url, request); }
   cancel(id: number): Observable<void> { return this.http.patch<void>(`${this.url}/${id}/cancel`, {}); }
   delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
   approve(id: number): Observable<void> { return this.http.patch<void>(`${this.url}/${id}/confirm`, {}); }
   reject(id: number): Observable<void> { return this.http.patch<void>(`${this.url}/${id}/reject`, {}); }
}
