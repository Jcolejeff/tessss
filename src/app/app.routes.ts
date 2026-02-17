import { Routes } from '@angular/router';
import { BuilderShell } from './builder/builder-shell/builder-shell';
import { FormListComponent } from './form-list/form-list';
import { formResolver } from './core/resolvers/form.resolver';
import { formListResolver } from './core/resolvers/form-list.resolver';

export const routes: Routes = [
  {
    path: '',
    component: FormListComponent,
    title: 'My Forms — Evona',
    resolve: { forms: formListResolver },
  },
  {
    path: 'edit/:id',
    component: BuilderShell,
    title: 'Edit Form — Evona',
    resolve: { form: formResolver },
  },
  {
    path: 'preview/:id',
    loadComponent: () => import('./runner/form-runner').then((m) => m.FormRunnerComponent),
    title: 'Form Preview — Evona',
    resolve: { form: formResolver },
  },
];
