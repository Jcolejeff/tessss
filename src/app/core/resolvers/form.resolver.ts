import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { tap } from 'rxjs';
import { FormDefinition } from '../models/form.schema';
import { FormDataService } from '../services/form-data.service';
import { FormStoreService } from '../services/form-store.service';

/**
 * Route resolver that loads form data into the store before the route activates.
 * Eliminates the "flash of stale data" when switching between forms.
 */
export const formResolver: ResolveFn<FormDefinition | undefined> = (route) => {
  const dataService = inject(FormDataService);
  const store = inject(FormStoreService);
  const id = route.paramMap.get('id')!;

  // Clear stale state immediately so nothing old is visible
  store.resetState();

  return dataService.getFormById$(id).pipe(
    tap((formData) => {
      if (formData) {
        store.hydrateForm(formData);
      } else {
        store.initEmptyForm(id);
      }
    }),
  );
};
