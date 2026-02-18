import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { FormSummary } from '../models/form-collection.types';
import { FormListService } from '../services/form-list.service';

export const formListResolver: ResolveFn<FormSummary[]> = () => {
  const formListService = inject(FormListService);
  return formListService.refresh$();
};
