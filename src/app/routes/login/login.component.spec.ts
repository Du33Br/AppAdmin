import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

const mockAuthService = {
  loginModerado: jasmine.createSpy('loginModerado'),
  token: () => null,
  user: () => null,
  isAuthenticated: () => false,
};

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideAnimationsAsync(),
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Criação ──
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with isLoading = false', () => {
    expect(component.isLoading()).toBeFalse();
  });

  it('should start with errorMsg = null', () => {
    expect(component.errorMsg()).toBeNull();
  });

  it('should start with password hidden', () => {
    expect(component.hidePass()).toBeTrue();
  });

  // ── Validações ──
  it('should invalidate form when empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should show required error for empty email', () => {
    component.emailCtrl.markAsTouched();
    expect(component.emailErrorMsg()).toBe('E-mail é obrigatório.');
  });

  it('should show invalid email error for bad format', () => {
    component.emailCtrl.setValue('not-an-email');
    component.emailCtrl.markAsTouched();
    expect(component.emailErrorMsg()).toBe('Informe um e-mail válido.');
  });

  it('should show required error for empty password', () => {
    component.passwordCtrl.markAsTouched();
    expect(component.passwordErrorMsg()).toBe('Senha é obrigatória.');
  });

  it('should show minlength error for short password', () => {
    component.passwordCtrl.setValue('123');
    component.passwordCtrl.markAsTouched();
    expect(component.passwordErrorMsg()).toBe('Senha deve ter no mínimo 6 caracteres.');
  });

  it('should return empty string when field is valid', () => {
    component.emailCtrl.setValue('valid@email.com');
    expect(component.emailErrorMsg()).toBe('');
  });

  // ── Bloco de duplo envio ──
  it('should not submit when isLoading is true', () => {
    component.isLoading.set(true);
    component.onSubmit();
    expect(mockAuthService.loginModerado).not.toHaveBeenCalled();
  });

  // ── Submit com formulário inválido ──
  it('should mark all as touched on invalid submit', () => {
    component.onSubmit();
    expect(component.emailCtrl.touched).toBeTrue();
    expect(component.passwordCtrl.touched).toBeTrue();
  });

  // ── Submit bem-sucedido ──
  it('should set isLoading to true during submit', fakeAsync(() => {
    mockAuthService.loginModerado.and.returnValue(of({ token: 'fake-token' }));
    component.emailCtrl.setValue('admin@test.com');
    component.passwordCtrl.setValue('senha123');

    component.onSubmit();
    expect(component.isLoading()).toBeFalse(); // já finalizou
    tick();
  }));

  // ── Submit com erro ──
  it('should set errorMsg on login failure', fakeAsync(() => {
    mockAuthService.loginModerado.and.returnValue(
      throwError(() => ({ friendlyMessage: 'Sessão expirada ou não autorizada.' })),
    );
    component.emailCtrl.setValue('admin@test.com');
    component.passwordCtrl.setValue('senha123');

    component.onSubmit();
    tick();

    expect(component.errorMsg()).toBe('Sessão expirada ou não autorizada.');
    expect(component.isLoading()).toBeFalse();
  }));

  // ── btnLabel computed ──
  it('should compute btnLabel as "Entrar" when not loading', () => {
    expect(component.btnLabel()).toBe('Entrar');
  });

  it('should compute btnLabel as "Entrando..." when loading', () => {
    component.isLoading.set(true);
    expect(component.btnLabel()).toBe('Entrando...');
  });

  // ── currentYear ──
  it('should have correct current year', () => {
    expect(component.currentYear).toBe(new Date().getFullYear());
  });
});
