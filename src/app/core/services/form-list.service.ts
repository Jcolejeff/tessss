import { Injectable, inject, DestroyRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, Observable, switchMap, tap } from 'rxjs';
import { FormSummary } from '../models/form-collection.types';
import { FormDataService } from './form-data.service';

/**
 * Collection service that manages the form list state.
 * Auto-refreshes when FormDataService emits mutation notifications,
 * ensuring the list is always up-to-date after edits.
 */
@Injectable({ providedIn: 'root' })
export class FormListService {
  private readonly _dataService = inject(FormDataService);
  private readonly _destroyRef = inject(DestroyRef);

  // ============================================
  // STATE
  // ============================================
  private readonly _list = signal<FormSummary[]>([]);
  private readonly _loading = signal(false);

  readonly list = this._list.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor() {
    // Auto-refresh the list whenever a form is saved anywhere in the app
    this._dataService.updated$
      .pipe(
        switchMap(() =>
          this._fetchList$().pipe(
            catchError((err: unknown) => {
              console.error('Auto-refresh failed:', err);
              this._loading.set(false);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe();
  }

  /**
   * Fetches the form list and updates signals.
   * Called by the resolver before the route activates.
   */
  refresh$(): Observable<FormSummary[]> {
    return this._fetchList$();
  }

  private _fetchList$(): Observable<FormSummary[]> {
    this._loading.set(true);
    return this._dataService.getFormSummaries$().pipe(
      tap((summaries) => {
        this._list.set(summaries);
        this._loading.set(false);
      }),
    );
  }
}
