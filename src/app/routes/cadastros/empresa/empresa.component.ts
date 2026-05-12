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
import { MtxGridModule } from '@ng-matero/extensions/grid';
import { MtxGridColumn } from '@ng-matero/extensions/grid';

import { EmpresaService } from '../../../core/services/empresa.service';
import { Empresa, EmpresaRequest } from '../../../doc/api-contracts.interfaces';

// ── Dialog ────────────────────────────────────────────────────────
@Component({
  selector: 'app-empresa-dialog',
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
    <h2 mat-dialog-title>{{ data?.id ? 'Editar' : 'Nova' }} Empresa</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="flex flex-col gap-3 pt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Razão Social</mat-label>
          <input
            matInput
            formControlName="razao"
            maxlength="150"
            aria-label="Razão Social"
            placeholder="Nome da empresa" />
          @if (form.get('razao')?.hasError('required') && form.get('razao')?.touched) {
            <mat-error>Razão Social é obrigatória</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Documento (CNPJ)</mat-label>
          <input
            matInput
            formControlName="documento"
            maxlength="15"
            aria-label="Documento CNPJ"
            placeholder="00.000.000/0000-00" />
          @if (form.get('documento')?.hasError('required') && form.get('documento')?.touched) {
            <mat-error>Documento é obrigatório</mat-error>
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
        aria-label="Salvar empresa">
        Salvar
      </button>
    </mat-dialog-actions>
  `,
})
export class EmpresaDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<EmpresaDialogComponent>);
  readonly data: Empresa | null = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    razao: [this.data?.razao ?? '', [Validators.required, Validators.maxLength(150)]],
    documento: [this.data?.documento ?? '', [Validators.required, Validators.maxLength(15)]],
  });

  confirm(): void {
    if (this.form.invalid) return;
    const result: EmpresaRequest = {
      id: this.data?.id,
      ...this.form.getRawValue(),
    };
    this.dialogRef.close(result);
  }
}

// ── List Component ────────────────────────────────────────────────
@Component({
  selector: 'app-empresa',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatDialogModule,
    MtxGridModule,
    MatTooltipModule,
  ],
  templateUrl: './empresa.component.html',
  styleUrl: './empresa.component.scss',
})
export class EmpresaComponent implements OnInit {
  private readonly service = inject(EmpresaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly rows = this.service.items;
  readonly loading = this.service.loading;

  readonly columns: MtxGridColumn[] = [
    { header: 'ID', field: 'id', width: '80px', sortable: true },
    { header: 'Razão Social', field: 'razao', sortable: true },
    { header: 'Documento (CNPJ)', field: 'documento' },
    { header: 'Ações', field: 'actions', width: '90px', pinned: 'right' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      error: (err: { status?: number; friendlyMessage?: string }) => {
        const msg = err.status === 401
          ? 'Sem permissão para acessar Empresas. Verifique seu acesso.'
          : (err.friendlyMessage ?? 'Erro ao carregar empresas.');
        this.snack.open(msg, 'Fechar', { duration: 5000 });
      },
    });
  }

  openDialog(row?: Empresa): void {
    const ref = this.dialog.open(EmpresaDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      disableClose: true,
      data: row ?? null,
    });
    ref.afterClosed().subscribe((result: EmpresaRequest | undefined) => {
      if (!result) return;
      const op$ = result.id ? this.service.update(result) : this.service.create(result);
      op$.subscribe({
        next: () => {
          this.snack.open('Empresa salva com sucesso!', 'OK', { duration: 3000 });
          this.load();
        },
        error: () => this.snack.open('Erro ao salvar empresa.', 'Fechar', { duration: 4000 }),
      });
    });
  }

  delete(row: Empresa): void {
    if (!row.id || !confirm(`Deseja excluir a empresa "${row.razao}"?`)) return;
    this.service.remove(row.id).subscribe({
      next: () => {
        this.snack.open('Empresa excluída!', 'OK', { duration: 3000 });
        this.load();
      },
      error: () => this.snack.open('Erro ao excluir empresa.', 'Fechar', { duration: 4000 }),
    });
  }
}
