import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Area, AreaRequest } from '../../doc/api-contracts.interfaces';

@Injectable({ providedIn: 'root' })
export class AreaService {
  private readonly http = inject(HttpClient);

  readonly items = signal<Area[]>([]);
  readonly loading = signal(false);

  getAll(): Observable<Area[]> {
    this.loading.set(true);
    return this.http.get<Area[]>(`${environment.apiUrl}/Area`).pipe(
      tap(data => this.items.set(data ?? [])),
      finalize(() => this.loading.set(false)),
    );
  }

  getById(id: number): Observable<Area> {
    return this.http.get<Area>(`${environment.apiUrl}/Area/${id}`);
  }

  create(data: AreaRequest): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/Area`, data);
  }

  update(data: AreaRequest): Observable<unknown> {
    return this.http.put(`${environment.apiUrl}/Area`, data);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${environment.apiUrl}/Area/${id}`);
  }
}
