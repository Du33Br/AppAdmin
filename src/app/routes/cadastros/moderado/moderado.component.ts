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

import { ModeradoCrudService } from '../../../core/services/moderado-crud.service';
import { ModeradoRequest } from '../../../doc/api-contracts.interfaces';

// ── Dialog ────────────────────────────────────────────────────────
@Component({
  selector: 'app-moderado-dialog',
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
    <h2 mat-dialog-title>{{ data?.id ? 'Editar' : 'Novo' }} Moderador</h2>
    <mat-dialog-content>
      <form [formGroup]="form" class="flex flex-col gap-3 pt-2">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Nome</mat-label>
          <input
            matInput
            formControlName="nome"
            aria-label="Nome do moderador"
            placeholder="Nome completo" />
          @if (form.get('nome')?.hasError('required') && form.get('nome')?.touched) {
            <mat-error>Nome é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>E-mail</mat-label>
          <input
            matInput
            formControlName="email"
            type="email"
            inputmode="email"
            aria-label="E-mail do moderador"
            placeholder="email@empresa.com" />
          @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
            <mat-error>E-mail é obrigatório</mat-error>
          }
          @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
            <mat-error>E-mail inválido</mat-error>
          }
        </mat-form-field>

        @if (!data?.id) {
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Senha</mat-label>
            <input
              matInput
              formControlName="senha"
              type="password"
              aria-label="Senha"
              placeholder="Mínimo 6 caracteres" />
            @if (form.get('senha')?.hasError('required') && form.get('senha')?.touched) {
              <mat-error>Senha é obrigatória</mat-error>
            }
            @if (form.get('senha')?.hasError('minlength') && form.get('senha')?.touched) {
              <mat-error>Mínimo de 6 caracteres</mat-error>
            }
          </mat-form-field>
        }

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>ID da Empresa</mat-label>
          <input
            matInput
            formControlName="empresaId"
            type="number"
            aria-label="ID da empresa"
            placeholder="ID da empresa vinculada" />
          @if (form.get('empresaId')?.hasError('required') && form.get('empresaId')?.touched) {
            <mat-error>ID da Empresa é obrigatório</mat-error>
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
        aria-label="Salvar moderador">
        Salvar
      </button>
    </mat-dialog-actions>
  `,
})
export class ModeradoDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ModeradoDialogComponent>);
  readonly data: ModeradoRequest | null = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    nome: [this.data?.nome ?? '', [Validators.required]],
    email: [this.data?.email ?? '', [Validators.required, Validators.email]],
    senha: [
      '',
      this.data?.id
        ? []
        : [Validators.required, Validators.minLength(6)],
    ],
    empresaId: [this.data?.empresaId ?? null as number | null, [Validators.required]],
  });

  confirm(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const result: ModeradoRequest = {
      id: this.data?.id,
      nome: raw.nome,
      email: raw.email,
      senha: raw.senha || undefined,
      empresaId: raw.empresaId ?? undefined,
    };
    this.dialogRef.close(result);
  }
}

// ── List Component ────────────────────────────────────────────────
@Component({
  selector: 'app-moderado',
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
  templateUrl: './moderado.component.html',
  styleUrl: './moderado.component.scss',
})
export class ModeradoComponent implements OnInit {
  private readonly service = inject(ModeradoCrudService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly rows = this.service.items;
  readonly loading = this.service.loading;

  readonly columns: MtxGridColumn[] = [
    { header: 'ID', field: 'id', width: '70px', sortable: true },
    { header: 'Nome', field: 'nome', sortable: true },
    { header: 'E-mail', field: 'email' },
    { header: 'Empresa', field: 'empresaId', width: '90px' },
    {
      header: 'Cadastro',
      field: 'dataCadastro',
      width: '140px',
      type: 'date',
    },
    { header: 'Ações', field: 'actions', width: '90px', pinned: 'right' },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      error: (err: { status?: number; friendlyMessage?: string }) => {
        const msg = err.status === 401
          ? 'Sem permissão para acessar Moderadores. Verifique seu acesso.'
          : (err.friendlyMessage ?? 'Erro ao carregar moderadores.');
        this.snack.open(msg, 'Fechar', { duration: 5000 });
      },
    });
  }

  openDialog(row?: ModeradoRequest): void {
    const ref = this.dialog.open(ModeradoDialogComponent, {
      width: '500px',
      maxWidth: '95vw',
      disableClose: true,
      data: row ?? null,
    });
    ref.afterClosed().subscribe((result: ModeradoRequest | undefined) => {
      if (!result) return;
      const op$ = result.id ? this.service.update(result) : this.service.create(result);
      op$.subscribe({
        next: () => {
          this.snack.open('Moderador salvo com sucesso!', 'OK', { duration: 3000 });
          this.load();
        },
        error: () => this.snack.open('Erro ao salvar moderador.', 'Fechar', { duration: 4000 }),
      });
    });
  }

  delete(row: ModeradoRequest): void {
    if (!row.id || !confirm(`Deseja excluir o moderador "${row.nome}"?`)) return;
    this.service.remove(row.id).subscribe({
      next: () => {
        this.snack.open('Moderador excluído!', 'OK', { duration: 3000 });
        this.load();
      },
      error: () => this.snack.open('Erro ao excluir moderador.', 'Fechar', { duration: 4000 }),
    });
  }
}
