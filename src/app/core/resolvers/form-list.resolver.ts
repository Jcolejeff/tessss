import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { FormSummary } from '../models/form-collection.types';
import { FormListService } from '../services/form-list.service';

/**
 * Route resolver that pre-loads the form list before the route activates.
 * Ensures the form list is populated and visible immediately on navigation.
 */
export const formListResolver: ResolveFn<FormSummary[]> = () => {
  const formListService = inject(FormListService);
  return formListService.refresh$();
};
