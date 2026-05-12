import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginResponse,
  ModeradoLoginResponse,
  RefreshTokenRequest,
  UserCredentials,
  Usuario,
} from '../../doc/api-contracts.interfaces';

const TOKEN_KEY  = 'app_token';
const USER_KEY   = 'app_user';
const EXPIRY_KEY = 'app_token_expiry';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http   = inject(HttpClient);
  private readonly router = inject(Router);

  // ── Estado reativo via Signals ──────────────────────────────────
  private readonly _token  = signal<string | null>(this.loadFromStorage(TOKEN_KEY));
  private readonly _user   = signal<Usuario | null>(this.loadUserFromStorage());
  private readonly _expiry = signal<string | null>(this.loadFromStorage(EXPIRY_KEY));

  /** Token JWT atual (somente leitura) */
  readonly token = this._token.asReadonly();

  /** Usuário autenticado atual (somente leitura) */
  readonly user = this._user.asReadonly();

  /** `true` se há token válido armazenado */
  readonly isAuthenticated = computed(() => {
    const token  = this._token();
    const expiry = this._expiry();
    if (!token) return false;
    if (expiry && new Date(expiry) < new Date()) {
      // Token expirado — não modifica signals dentro do computed,
      // o logout/guard tratará o redirecionamento
      return false;
    }
    return true;
  });

  // ── Autenticação via Moderado ───────────────────────────────────

  /**
   * POST /Moderado/login
   * Autentica o usuário com email/senha ou token Google.
   * O campo `tokenGoogle` é obrigatório pela API (enviar string vazia quando não usado).
   */
  loginModerado(credentials: UserCredentials): Observable<ModeradoLoginResponse> {
    const payload: UserCredentials = {
      email:       credentials.email ?? '',
      password:    credentials.password ?? '',
      tokenGoogle: credentials.tokenGoogle ?? '',
    };
    return this.http
      .post<ModeradoLoginResponse>(`${environment.apiUrl}/Moderado/login`, payload)
      .pipe(tap(response => {
        if (response.acesso && response.token) {
          this.persistToken(response.token);
        }
      }));
  }

  /**
   * POST /Usuario/login
   * Autentica um usuário comum.
   */
  loginUsuario(credentials: UserCredentials): Observable<string> {
    const payload: UserCredentials = {
      email:       credentials.email ?? '',
      password:    credentials.password ?? '',
      tokenGoogle: credentials.tokenGoogle ?? '',
    };
    return this.http
      .post(`${environment.apiUrl}/Usuario/login`, payload, { responseType: 'text' })
      .pipe(tap(token => this.persistToken(token)));
  }

  // ── Refresh Token ───────────────────────────────────────────────

  /**
   * POST /Usuario/refresh-token
   * Renova o token de acesso usando o token atual.
   */
  refreshToken(): Observable<LoginResponse> {
    const currentToken = this._token();
    const body: RefreshTokenRequest = { token: currentToken };
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/Usuario/refresh-token`, body)
      .pipe(tap(response => this.persistSession(response)));
  }

  // ── Logout ──────────────────────────────────────────────────────

  logout(): void {
    this.clearStorage();
    this.router.navigate(['/login']);
  }

  // ── Privados ────────────────────────────────────────────────────

  private persistToken(rawToken: string): void {
    const token = rawToken.trim().replace(/^"|"$/g, '');
    // DEBUG — remover após diagnóstico
    console.log('%c[Auth] Token recebido (raw):', 'color: #34d399;', rawToken.substring(0, 60));
    console.log('%c[Auth] Token armazenado:', 'color: #34d399;', token.substring(0, 60));
    this._token.set(token);
    localStorage.setItem(TOKEN_KEY, token);

    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as { exp?: number; unique_name?: string };
      if (payload.exp) {
        const expDate = new Date(payload.exp * 1000).toISOString();
        this._expiry.set(expDate);
        localStorage.setItem(EXPIRY_KEY, expDate);
      }
    } catch {
      // Token não-JWT ou malformado: ignora expiração
    }
  }

  private persistSession(response: LoginResponse): void {
    const token = response.token;
    this.persistToken(token);
    if (response.usuario) {
      this._user.set(response.usuario);
      localStorage.setItem(USER_KEY, JSON.stringify(response.usuario));
    }
  }

  private clearStorage(): void {
    this._token.set(null);
    this._user.set(null);
    this._expiry.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EXPIRY_KEY);
  }

  private loadFromStorage(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private loadUserFromStorage(): Usuario | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
