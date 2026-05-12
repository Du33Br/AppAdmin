import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  MatDialogModule,
  MatDialog,
  MAT_DIALOG_DATA,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MtxGridModule, MtxGridColumn } from '@ng-matero/extensions/grid';

import { AreaService } from '../../../core/services/area.service';
import { Area, AreaRequest } from '../../../doc/api-contracts.interfaces';

// ── Dialog ────────────────────────────────────────────────────────
@Component({
  selector: 'app-area-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data?.id ? 'Editar' : 'Nova' }} Área</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="flex flex-col gap-3 pt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Nome</mat-label>
          <input
            matInput
            formControlName="nome"
            aria-label="Nome da área"
            placeholder="Ex: Tecnologia" />
          @if (form.get('nome')?.hasError('required') && form.get('nome')?.touched) {
            <mat-error>Nome é obrigatório</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="gap-2 px-4 pb-4">
      <button mat-stroked-button mat-dialog-close aria-label="Cancelar">Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="form.invalid"
        (click)="confirm()"
        aria-label="Salvar área">
        Salvar
      </button>
    </mat-dialog-actions>
  `,
})
export class AreaDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<AreaDialogComponent>);
  readonly data: Area | null = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    nome: [this.data?.nome ?? '', [Validators.required]],
  });

  confirm(): void {
    if (this.form.invalid) return;
    const result: AreaRequest = {
      id: this.data?.id,
      ...this.form.getRawValue(),
    };
    this.dialogRef.close(result);
  }
}

// ── List Component ────────────────────────────────────────────────
@Component({
  selector: 'app-area',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatDialogModule,
    MatTooltipModule,
    MtxGridModule,
  ],
  templateUrl: './area.component.html',
  styleUrl: './area.component.scss',
})
export class AreaComponent implements OnInit {
  private readonly service = inject(AreaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly rows = this.service.items;
  readonly loading = this.service.loading;

  readonly columns: MtxGridColumn[] = [
    { header: 'ID', field: 'id', width: '80px', sortable: true },
    { header: 'Nome', field: 'nome', sortable: true },
    { header: 'Ações', field: 'actions', width: '90px', pinned: 'right' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      error: (err: { status?: number; friendlyMessage?: string }) => {
        const msg = err.status === 401
          ? 'Sem permissão para acessar Áreas. Verifique seu acesso.'
          : (err.friendlyMessage ?? 'Erro ao carregar áreas.');
        this.snack.open(msg, 'Fechar', { duration: 5000 });
      },
    });
  }

  openDialog(row?: Area): void {
    const ref = this.dialog.open(AreaDialogComponent, {
      width: '420px',
      maxWidth: '95vw',
      disableClose: true,
      data: row ?? null,
    });
    ref.afterClosed().subscribe((result: AreaRequest | undefined) => {
      if (!result) return;
      const op$ = result.id ? this.service.update(result) : this.service.create(result);
      op$.subscribe({
        next: () => {
          this.snack.open('Área salva com sucesso!', 'OK', { duration: 3000 });
          this.load();
        },
        error: () => this.snack.open('Erro ao salvar área.', 'Fechar', { duration: 4000 }),
      });
    });
  }

  delete(row: Area): void {
    if (!row.id || !confirm(`Deseja excluir a área "${row.nome}"?`)) return;
    this.service.remove(row.id).subscribe({
      next: () => {
        this.snack.open('Área excluída!', 'OK', { duration: 3000 });
        this.load();
      },
      error: () => this.snack.open('Erro ao excluir área.', 'Fechar', { duration: 4000 }),
    });
  }
}
