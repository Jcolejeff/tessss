import { Injectable, inject } from '@angular/core';
import { Observable, Subject, tap, map } from 'rxjs';
import { FormDefinition } from '../models/form.schema';
import { FormSummary } from '../models/form-collection.types';
import { MockDataService } from './mock-data.service';

/**
 * Data access layer for form CRUD operations.
 * Wraps MockDataService (swappable to HttpClient when a real backend exists).
 * Emits mutation notifications via `updated$` so consumers can react to changes.
 */
@Injectable({ providedIn: 'root' })
export class FormDataService {
  private readonly _mockData = inject(MockDataService);

  /** Emits the form ID whenever a form is saved (created or updated). */
  private readonly _updated$ = new Subject<string>();
  readonly updated$ = this._updated$.asObservable();

  /**
   * Retrieves all forms as lightweight summaries for list views.
   * When a real backend exists, this would call a dedicated endpoint
   * that returns summaries directly without the full blocks map.
   */
  getFormSummaries$(): Observable<FormSummary[]> {
    return this._mockData.getForms().pipe(
      map((forms) =>
        forms.map((form) => ({
          id: form.id,
          title: form.title,
          workspaceId: form.workspaceId,
          pageCount: form.pages.length,
          blockCount: Object.keys(form.blocks).length,
        })),
      ),
    );
  }

  /** Retrieves a single form by ID. */
  getFormById$(id: string): Observable<FormDefinition | undefined> {
    return this._mockData.getFormById(id);
  }

  /** Persists a form (create or update) and notifies subscribers. */
  saveForm$(form: FormDefinition): Observable<void> {
    return this._mockData.saveForm(form).pipe(tap(() => this._updated$.next(form.id)));
  }
}
