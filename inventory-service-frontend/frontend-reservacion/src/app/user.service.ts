import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { User } from './models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly url = `${environment.apiUrl}/users`;
  constructor(private readonly http: HttpClient) {}
  all(): Observable<User[]> { return this.http.get<User[]>(this.url); }
}
