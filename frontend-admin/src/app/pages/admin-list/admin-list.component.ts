import { HttpErrorResponse } from '@angular/common/http';
import { afterRenderEffect, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, OnInit, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AdminField, AdminRow, AdminSection, AdminValues } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminDate, isAdminInteger } from '../../services/admin-api.service';

@Component({
  selector: 'app-admin-list',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-list.component.html',
  styleUrl: './admin-list.component.css',
})
export class AdminListComponent implements OnInit {
  readonly section = input.required<AdminSection>();
  private readonly api = inject(AdminApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly editorDialog = viewChild.required<ElementRef<HTMLDialogElement>>('editorDialog');
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  private editorTrigger: HTMLButtonElement | undefined;

  protected readonly rows = signal<AdminRow[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly editor = signal<{ row: AdminRow | null; form: FormRecord<FormControl<string>> } | null>(null);
  protected readonly pendingDelete = signal<AdminRow | null>(null);
  protected readonly filters = signal<Record<string, string | undefined>>({});
  private readonly sort = signal<{ key: string; direction: 'ascending' | 'descending' } | null>(null);
  protected readonly visibleRows = computed(() => {
    const filters = this.filters();
    const fields = this.section().fields;
    const active = fields.flatMap(field => {
      const query = normalizeFilter(filters[field.key] ?? '');
      return query ? [{ field, query }] : [];
    });
    const rows = (this.rows() ?? []).filter(row => active.every(({ field, query }) =>
      field.kind === 'boolean'
        ? String(row.values[field.key]) === query
        : normalizeFilter(String(this.displayValue(row, field))).includes(query),
    ));
    const sort = this.sort();
    const field = fields.find(field => field.key === sort?.key);
    if (!sort || !field) return rows;

    const direction = sort.direction === 'ascending' ? 1 : -1;
    return rows.sort((left, right) => {
      const a = left.values[field.key];
      const b = right.values[field.key];
      const aEmpty = a === null || a === '';
      const bEmpty = b === null || b === '';
      if (aEmpty || bEmpty) return Number(aEmpty) - Number(bEmpty);

      const order = field.kind === 'integer' || field.kind === 'boolean'
        ? Number(a) - Number(b)
        : columnCollator.compare(String(this.displayValue(left, field)), String(this.displayValue(right, field)));
      return direction * order;
    });
  });
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selectedRow = computed(() => this.visibleRows().find(row => row.id === this.selectedId()));
  protected readonly actionsLocked = computed(() =>
    this.loading() || this.busy() || !!this.editor() || !!this.pendingDelete(),
  );
  protected readonly editorFields = computed(() => this.section().fields.filter(field => !this.editor()?.row || !field.createOnly));

  constructor() {
    afterRenderEffect({
      write: () => {
        const dialog = this.editorDialog().nativeElement;
        if (this.editor()) {
          if (!dialog.open) dialog.showModal();
        } else if (dialog.open) {
          dialog.close();
          const trigger = this.editorTrigger;
          (trigger?.isConnected && !trigger.disabled ? trigger : this.heading().nativeElement).focus();
          this.editorTrigger = undefined;
        }
      },
    });
  }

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
      next: rows => {
        this.rows.set(rows);
        if (!this.selectedRow()) this.selectedId.set(null);
      },
      error: error => this.report(error, 'No se pudo cargar el listado'),
    });
  }

  protected select(row: AdminRow): void {
    if (!this.actionsLocked()) this.selectedId.set(row.id);
  }

  protected filterColumn(key: string, value: string): void {
    this.filters.update(filters => ({ ...filters, [key]: value }));
    if (!this.selectedRow()) this.selectedId.set(null);
  }

  protected sortDirection(key: string): 'ascending' | 'descending' | null {
    const sort = this.sort();
    return sort?.key === key ? sort.direction : null;
  }

  protected sortColumn(key: string): void {
    this.sort.set({ key, direction: this.sortDirection(key) === 'ascending' ? 'descending' : 'ascending' });
  }

  protected displayValue(row: AdminRow, field: AdminField): string | number {
    const value = row.values[field.key];
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';
    return row.labels?.[field.key] ?? field.options?.find(option => option.id === value)?.label
      ?? (value === '' ? '—' : (value ?? '—'));
  }

  protected optionsFor(field: AdminField, row: AdminRow | null) {
    const options = field.options;
    if (!options) return undefined;
    if (field.createOnly) {
      const registeredIds = new Set(this.rows()?.map(record => record.id.toLowerCase()));
      return options.filter(option => !registeredIds.has(option.id.toLowerCase()));
    }
    const assigned = row?.values[field.key];
    return typeof assigned === 'string' && !options.some(option => option.id === assigned)
      ? [{ id: assigned, label: row?.labels?.[field.key] ?? assigned }, ...options]
      : options;
  }

  protected create(trigger: HTMLButtonElement): void {
    this.resetMessages();
    this.editorTrigger = trigger;
    this.openEditor(null);
  }

  protected edit(row: AdminRow, trigger: HTMLButtonElement): void {
    this.resetMessages();
    this.busy.set(true);
    this.api.get(this.section(), row.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.busy.set(false)),
    ).subscribe({
      next: record => {
        this.editorTrigger = trigger;
        this.openEditor(record);
      },
      error: error => this.report(error, 'No se pudo cargar el registro'),
    });
  }

  protected cancelEditor(event?: Event): void {
    event?.preventDefault();
    if (!this.busy()) {
      this.resetMessages();
      this.editor.set(null);
    }
  }

  protected save(): void {
    const editor = this.editor();
    if (!editor || this.busy()) return;
    if (editor.form.invalid) {
      editor.form.markAllAsTouched();
      return;
    }

    const values: AdminValues = {};
    for (const field of this.editorFields()) {
      const text = editor.form.controls[field.key].value.trim();
      if (field.kind === 'integer' && !text) continue;
      const value = field.kind === 'integer' ? Number(text) : field.kind === 'boolean' ? text === 'true' : text;
      if (editor.row && value === (editor.row.values[field.key] ?? '')) continue;
      values[field.key] = editor.row === null && !text ? null : value;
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
        this.selectedId.set(null);
        this.notice.set('Registro eliminado.');
        this.load();
      },
      error: error => this.report(error, 'No se pudo confirmar la eliminación'),
    });
  }

  private openEditor(row: AdminRow | null): void {
    const form = new FormRecord<FormControl<string>>({});
    for (const field of this.section().fields) {
      if (row && field.createOnly) continue;
      form.addControl(field.key, new FormControl(String(row?.values[field.key] ?? (field.kind === 'boolean' ? false : '')), {
        nonNullable: true,
        validators: field.kind === 'integer'
          ? control => {
            const text = control.value.trim();
            if (!text && !field.required && typeof row?.values[field.key] !== 'number') return null;
            return /^-?\d+$/.test(text) && isAdminInteger(Number(text)) ? null : { integer: true };
          }
          : field.kind === 'date' ? control =>
            isAdminDate(control.value) || (!control.value && !field.required && !row?.values[field.key])
              ? null : { date: true }
          : field.required ? [Validators.required, Validators.pattern(/\S/)] : null,
      }));
    }
    if (this.section().idKey === 'id_matchday') {
      form.addValidators(() => {
        const start = form.controls['start_date'].value;
        const finish = form.controls['finish_date'].value;
        return isAdminDate(start) && isAdminDate(finish) && finish < start ? { dateRange: true } : null;
      });
      form.updateValueAndValidity();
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

const columnCollator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

function normalizeFilter(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
}
