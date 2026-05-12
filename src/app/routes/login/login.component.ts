import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

// Validador customizado: sem espaços iniciais/finais
function noWhitespace(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (value && value !== value.trim()) {
    return { whitespace: true };
  }
  return null;
}

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatDividerModule,
    MatTooltipModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb          = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router      = inject(Router);

  readonly currentYear = new Date().getFullYear();

  // ── Signals de estado ────────────────────────────────────────────
  readonly isLoading   = signal(false);
  readonly errorMsg    = signal<string | null>(null);
  readonly hidePass    = signal(true);
  readonly submitCount = signal(0); // evita duplo envio

  /** Texto do botão calculado via computed (reatividade automática) */
  readonly btnLabel = computed(() => (this.isLoading() ? 'Entrando...' : 'Entrar'));

  /** aria-live region: anuncia erro para leitores de tela */
  readonly liveMessage = computed(() => this.errorMsg() ?? '');

  // ── Formulário Reativo ───────────────────────────────────────────
  readonly form = this.fb.nonNullable.group({
    email: [
      '',
      [Validators.required, Validators.email, noWhitespace],
    ],
    password: [
      '',
      [Validators.required, Validators.minLength(6), Validators.maxLength(128)],
    ],
    rememberMe: [false],
  });

  // Atalhos para controles (leitura limpa no template)
  get emailCtrl()    { return this.form.controls.email; }
  get passwordCtrl() { return this.form.controls.password; }

  // ── Helpers de mensagem de erro ──────────────────────────────────
  emailErrorMsg(): string {
    const c = this.emailCtrl;
    if (c.hasError('required'))    return 'E-mail é obrigatório.';
    if (c.hasError('email'))       return 'Informe um e-mail válido.';
    if (c.hasError('whitespace'))  return 'E-mail não pode começar ou terminar com espaços.';
    return '';
  }

  passwordErrorMsg(): string {
    const c = this.passwordCtrl;
    if (c.hasError('required'))   return 'Senha é obrigatória.';
    if (c.hasError('minlength'))  return 'Senha deve ter no mínimo 6 caracteres.';
    if (c.hasError('maxlength'))  return 'Senha não pode ultrapassar 128 caracteres.';
    return '';
  }

  // ── Submit ───────────────────────────────────────────────────────
  onSubmit(): void {
    // Bloqueia duplo clique
    if (this.isLoading()) return;

    this.form.markAllAsTouched();

    if (this.form.invalid) {
      // Foca o primeiro campo inválido para acessibilidade
      const firstInvalidKey = Object.keys(this.form.controls).find(
        key => this.form.get(key)?.invalid,
      );
      if (firstInvalidKey) {
        const el = document.getElementById(`field-${firstInvalidKey}`);
        el?.focus();
      }
      return;
    }

    this.isLoading.set(true);
    this.errorMsg.set(null);
    this.submitCount.update(n => n + 1);

    const { email, password } = this.form.getRawValue();

    // tokenGoogle enviado como string vazia (campo obrigatório pela API)
    this.authService.loginModerado({ email, password, tokenGoogle: '' }).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (response.acesso) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMsg.set('Acesso negado. Verifique suas credenciais.');
        }
      },
      error: (err: { friendlyMessage?: string; status?: number }) => {
        this.isLoading.set(false);
        const msg = err.status === 401
          ? 'E-mail ou senha incorretos. Verifique seus dados.'
          : (err.friendlyMessage ?? 'Erro ao realizar login. Tente novamente.');
        this.errorMsg.set(msg);
        document.getElementById('field-email')?.focus();
      },
    });
  }
}
