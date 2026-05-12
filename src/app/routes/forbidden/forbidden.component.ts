import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-50 dark:bg-gray-900">
      <mat-icon class="text-8xl text-red-400" style="font-size: 6rem; width: 6rem; height: 6rem;">lock</mat-icon>
      <h1 class="text-4xl font-bold text-gray-800 dark:text-gray-100">403</h1>
      <p class="text-gray-500 dark:text-gray-400 text-center max-w-sm">
        Você não tem permissão para acessar este recurso.
      </p>
      <button mat-flat-button color="primary" (click)="goBack()">
        Voltar ao Dashboard
      </button>
    </div>
  `,
})
export class ForbiddenComponent {
  private readonly router = inject(Router);
  goBack(): void { this.router.navigate(['/dashboard']); }
}
