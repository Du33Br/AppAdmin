import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Profissao, ProfissaoRequest } from '../../doc/api-contracts.interfaces';

@Injectable({ providedIn: 'root' })
export class ProfissaoService {
  private readonly http = inject(HttpClient);

  readonly items = signal<Profissao[]>([]);
  readonly loading = signal(false);

  getAll(): Observable<Profissao[]> {
    this.loading.set(true);
    return this.http.get<Profissao[]>(`${environment.apiUrl}/Profissao`).pipe(
      tap(data => this.items.set(data ?? [])),
      finalize(() => this.loading.set(false)),
    );
  }

  getById(id: number): Observable<Profissao> {
    return this.http.get<Profissao>(`${environment.apiUrl}/Profissao/${id}`);
  }

  create(data: ProfissaoRequest): Observable<unknown> {
    return this.http.post(`${environment.apiUrl}/Profissao`, data);
  }

  update(data: ProfissaoRequest): Observable<unknown> {
    return this.http.put(`${environment.apiUrl}/Profissao`, data);
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${environment.apiUrl}/Profissao/${id}`);
  }
}
