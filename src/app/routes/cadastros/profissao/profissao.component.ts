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

import { ProfissaoService } from '../../../core/services/profissao.service';
import { Profissao, ProfissaoRequest } from '../../../doc/api-contracts.interfaces';

// ── Dialog ────────────────────────────────────────────────────────
@Component({
  selector: 'app-profissao-dialog',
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
    <h2 mat-dialog-title>{{ data?.id ? 'Editar' : 'Nova' }} Profissão</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="flex flex-col gap-3 pt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Código</mat-label>
          <input
            matInput
            formControlName="codigo"
            aria-label="Código da profissão"
            placeholder="Ex: 0101-05" />
          @if (form.get('codigo')?.hasError('required') && form.get('codigo')?.touched) {
            <mat-error>Código é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Descrição</mat-label>
          <input
            matInput
            formControlName="descricao"
            aria-label="Descrição da profissão"
            placeholder="Ex: Engenheiro de Software" />
          @if (form.get('descricao')?.hasError('required') && form.get('descricao')?.touched) {
            <mat-error>Descrição é obrigatória</mat-error>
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
        aria-label="Salvar profissão">
        Salvar
      </button>
    </mat-dialog-actions>
  `,
})
export class ProfissaoDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ProfissaoDialogComponent>);
  readonly data: Profissao | null = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    codigo: [this.data?.codigo ?? '', [Validators.required]],
    descricao: [this.data?.descricao ?? '', [Validators.required]],
  });

  confirm(): void {
    if (this.form.invalid) return;
    const result: ProfissaoRequest = {
      id: this.data?.id,
      ...this.form.getRawValue(),
    };
    this.dialogRef.close(result);
  }
}

// ── List Component ────────────────────────────────────────────────
@Component({
  selector: 'app-profissao',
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
  templateUrl: './profissao.component.html',
  styleUrl: './profissao.component.scss',
})
export class ProfissaoComponent implements OnInit {
  private readonly service = inject(ProfissaoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly rows = this.service.items;
  readonly loading = this.service.loading;

  readonly columns: MtxGridColumn[] = [
    { header: 'ID', field: 'id', width: '70px', sortable: true },
    { header: 'Código', field: 'codigo', width: '130px' },
    { header: 'Descrição', field: 'descricao', sortable: true },
    { header: 'Ações', field: 'actions', width: '90px', pinned: 'right' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      error: (err: { status?: number; friendlyMessage?: string }) => {
        const msg = err.status === 401
          ? 'Sem permissão para acessar Profissões. Verifique seu acesso.'
          : (err.friendlyMessage ?? 'Erro ao carregar profissões.');
        this.snack.open(msg, 'Fechar', { duration: 5000 });
      },
    });
  }

  openDialog(row?: Profissao): void {
    const ref = this.dialog.open(ProfissaoDialogComponent, {
      width: '460px',
      maxWidth: '95vw',
      disableClose: true,
      data: row ?? null,
    });
    ref.afterClosed().subscribe((result: ProfissaoRequest | undefined) => {
      if (!result) return;
      const op$ = result.id ? this.service.update(result) : this.service.create(result);
      op$.subscribe({
        next: () => {
          this.snack.open('Profissão salva com sucesso!', 'OK', { duration: 3000 });
          this.load();
        },
        error: () => this.snack.open('Erro ao salvar profissão.', 'Fechar', { duration: 4000 }),
      });
    });
  }

  delete(row: Profissao): void {
    if (!row.id || !confirm(`Deseja excluir a profissão "${row.descricao}"?`)) return;
    this.service.remove(row.id).subscribe({
      next: () => {
        this.snack.open('Profissão excluída!', 'OK', { duration: 3000 });
        this.load();
      },
      error: () => this.snack.open('Erro ao excluir profissão.', 'Fechar', { duration: 4000 }),
    });
  }
}
