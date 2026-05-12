import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ModeradoRequest } from '../../doc/api-contracts.interfaces';

@Injectable({ providedIn: 'root' })
export class ModeradoCrudService {
  private readonly http = inject(HttpClient);

  readonly items = signal<ModeradoRequest[]>([]);
  readonly loading = signal(false);

  getAll(): Observable<ModeradoRequest[]> {
    this.loading.set(true);
    return this.http.get<ModeradoRequest[]>(`${environment.apiUrl}/Moderado`).pipe(
      tap(data => this.items.set(data ?? [])),
      finalize(() => this.loading.set(false)),
    );
  }

  getById(id: number): Observable<ModeradoRequest> {
    return this.http.get<ModeradoRequest>(`${environment.apiUrl}/Moderado/${id}`);
  }

  create(data: ModeradoRequest): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/Moderado`, data);
  }

  update(data: ModeradoRequest): Observable<unknown> {
    return this.http.put(`${environment.apiUrl}/Moderado`, data);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${environment.apiUrl}/Moderado/${id}`);
  }
}
