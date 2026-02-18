import { Injectable, inject } from '@angular/core';
import { Observable, Subject, tap, map } from 'rxjs';
import { FormDefinition } from '../models/form.schema';
import { FormSummary } from '../models/form-collection.types';
import { MockDataService } from './mock-data.service';

@Injectable({ providedIn: 'root' })
export class FormDataService {
  private readonly _mockData = inject(MockDataService);

  private readonly _updated$ = new Subject<string>();
  readonly updated$ = this._updated$.asObservable();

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

  getFormById$(id: string): Observable<FormDefinition | undefined> {
    return this._mockData.getFormById(id);
  }

  createForm$(): Observable<FormDefinition> {
    return this._mockData.createForm().pipe(tap((form) => this._updated$.next(form.id)));
  }

  saveForm$(form: FormDefinition): Observable<void> {
    return this._mockData.saveForm(form).pipe(tap(() => this._updated$.next(form.id)));
  }
}
