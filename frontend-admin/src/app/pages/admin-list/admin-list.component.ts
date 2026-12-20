import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AdminRow, AdminSection, AdminValues } from '../../interfaces/admin-section.interface';
import { AdminApiService } from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-list',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-list.component.html',
  styleUrl: './admin-list.component.css',
})
export class AdminListComponent implements OnInit {
  readonly section = input.required<AdminSection>();
  private readonly api = inject(AdminApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly rows = signal<AdminRow[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly editor = signal<{ row: AdminRow | null; form: FormRecord<FormControl<string>> } | null>(null);
  protected readonly pendingDelete = signal<AdminRow | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.api.list(this.section()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.loading.set(false)),
    ).subscribe({
      next: rows => this.rows.set(rows),
      error: error => this.report(error, 'No se pudo cargar el listado'),
    });
  }

  protected create(): void {
    this.resetMessages();
    this.openEditor(null);
  }

  protected edit(row: AdminRow): void {
    this.resetMessages();
    this.busy.set(true);
    this.api.get(this.section(), row.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: record => this.openEditor(record),
      error: error => this.report(error, 'No se pudo cargar el registro'),
    });
  }

  protected save(): void {
    const editor = this.editor();
    if (!editor || this.busy()) return;
    if (editor.form.invalid) {
      editor.form.markAllAsTouched();
      return;
    }

    const values: AdminValues = {};
    for (const [key, value] of Object.entries(editor.form.getRawValue())) {
      const text = value.trim();
      if (editor.row && text === (editor.row.values[key] ?? '')) continue;
      values[key] = editor.row === null && !text ? null : text;
    }
    if (editor.row && Object.keys(values).length === 0) {
      this.editor.set(null);
      return;
    }
    this.resetMessages();
    this.busy.set(true);
    this.api.save(this.section(), editor.row?.id ?? null, values).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: () => {
        this.editor.set(null);
        this.notice.set('Registro guardado.');
        this.load();
      },
      error: error => this.report(error, 'No se pudo confirmar el guardado'),
    });
  }

  protected requestDelete(row: AdminRow): void {
    this.resetMessages();
    this.pendingDelete.set(row);
  }

  protected delete(): void {
    const row = this.pendingDelete();
    if (!row || this.busy()) return;
    this.resetMessages();
    this.busy.set(true);
    this.api.delete(this.section(), row.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.notice.set('Registro eliminado.');
        this.load();
      },
      error: error => this.report(error, 'No se pudo confirmar la eliminación'),
    });
  }

  private openEditor(row: AdminRow | null): void {
    const form = new FormRecord<FormControl<string>>({});
    for (const field of this.section().fields) {
      form.addControl(field.key, new FormControl(row?.values[field.key] ?? '', {
        nonNullable: true,
        validators: field.required ? [Validators.required, Validators.pattern(/\S/)] : null,
      }));
    }
    this.editor.set({ row, form });
  }

  private resetMessages(): void {
    this.error.set('');
    this.notice.set('');
  }

  private report(error: unknown, action: string): void {
    const status = error instanceof HttpErrorResponse ? error.status : undefined;
    const detail = status === 0 ? ' No se pudo conectar con la API.'
      : status === 404 && this.rows() === null ? ' El endpoint no está disponible en el backend desplegado.'
      : status ? ` La API devolvió HTTP ${status}.`
      : ' La respuesta de la API no confirmó la operación.';
    this.error.set(`${action}.${detail}`);
  }
}
