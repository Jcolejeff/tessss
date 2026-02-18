import { Component, inject, ChangeDetectionStrategy, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormDataService } from '../core/services/form-data.service';
import { FormListService } from '../core/services/form-list.service';

@Component({
  selector: 'app-form-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './form-list.html',
  styleUrl: './form-list.scss',
})
export class FormListComponent {
  private readonly _router = inject(Router);
  private readonly _formList = inject(FormListService);
  private readonly _dataService = inject(FormDataService);
  private readonly _destroyRef = inject(DestroyRef);

  readonly forms = this._formList.list;
  readonly loading = this._formList.loading;

  openForm(id: string): void {
    this._router.navigate(['/edit', id]);
  }

  createForm(): void {
    this._dataService
      .createForm$()
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (form) => this._router.navigate(['/edit', form.id]),
        error: (err: unknown) => console.error('Failed to create form:', err),
      });
  }
}
