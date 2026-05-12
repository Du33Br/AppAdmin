import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpEvent,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, catchError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Mensagens amigáveis por código HTTP
const ERROR_MESSAGES: Record<number, string> = {
  400: 'Requisição inválida. Verifique os dados enviados.',
  401: 'Sessão expirada ou não autorizada. Faça login novamente.',
  403: 'Acesso negado. Você não tem permissão para este recurso.',
  404: 'Recurso não encontrado.',
  409: 'Conflito de dados. O registro já existe.',
  422: 'Dados inválidos. Verifique as informações enviadas.',
  429: 'Muitas requisições. Aguarde um momento e tente novamente.',
  500: 'Erro interno do servidor. Tente novamente mais tarde.',
  502: 'Serviço temporariamente indisponível. Tente novamente.',
  503: 'Serviço em manutenção. Tente novamente em breve.',
};

/**
 * Interceptor funcional (Angular 18+) responsável por:
 *  1. Anexar o Bearer Token em todas as requisições.
 *  2. Tratar erros HTTP globais com logs amigáveis.
 *  3. Redirecionar para login em caso de 401.
 */
export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router      = inject(Router);

  // 1. Clonar request anexando o Bearer Token, se disponível
  const token       = authService.token();

  // DEBUG — remover após diagnóstico
  console.group(`%c[Interceptor] ${req.method} ${req.url}`, 'color: #60a5fa;');
  console.log('Token presente?', !!token);
  if (token) console.log('Token (50 chars):', token.substring(0, 50) + '...');
  console.groupEnd();

  // Só adiciona Authorization se houver token
  // Não força Content-Type em GETs para evitar rejeição CORS
  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  // Adiciona Content-Type apenas em requisições com body (POST, PUT, PATCH)
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(req.method);
  if (hasBody && !req.headers.has('Content-Type')) {
    headers['Content-Type'] = 'application/json';
  }

  const authorizedReq = Object.keys(headers).length
    ? req.clone({ setHeaders: headers })
    : req;

  // 2. Processar e tratar erros globalmente
  return next(authorizedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const friendlyMessage =
        ERROR_MESSAGES[error.status] ?? `Erro inesperado (${error.status}).`;

      switch (error.status) {
        case 401:
          console.warn(
            `%c[Auth] 401 — ${friendlyMessage}`,
            'color: #f59e0b; font-weight: bold;',
            { url: req.url },
          );
          // Só desloga se não havia token (sessão inválida).
          // Se havia token, pode ser permissão insuficiente — não desloga.
          if (!token) {
            authService.logout();
          }
          break;

        case 403:
          console.warn(
            `%c[Auth] 403 — ${friendlyMessage}`,
            'color: #ef4444; font-weight: bold;',
            { url: req.url, user: authService.user()?.user },
          );
          router.navigate(['/forbidden']);
          break;

        case 500:
        case 502:
        case 503:
          console.error(
            `%c[API] ${error.status} — ${friendlyMessage}`,
            'color: #dc2626; font-weight: bold;',
            { url: req.url, detail: error.error },
          );
          break;

        default:
          if (error.status >= 400) {
            console.warn(
              `%c[API] ${error.status} — ${friendlyMessage}`,
              'color: #6b7280;',
              { url: req.url, detail: error.error },
            );
          }
      }

      // Enriquecer o erro com a mensagem amigável antes de propagar
      return throwError(() => ({
        ...error,
        friendlyMessage,
      }));
    }),
  );
};
