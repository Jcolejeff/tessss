import { Component, input, inject, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

import { Page } from '../../../core/models/form.schema';
import { FormStoreService } from '../../../core/services/form-store.service';

@Component({
  selector: 'app-page-properties',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatIconModule
  ],
  templateUrl: './page-properties.html', // ✅ Angular 21 Standard
  styleUrl: './page-properties.scss'     // ✅ Angular 21 Standard
})
export class PagePropertiesComponent {
  readonly page = input.required<Page>();
  
  protected readonly _fb = inject(FormBuilder);
  protected readonly _store = inject(FormStoreService);

  protected readonly form: FormGroup = this._fb.group({
    title: ['']
  });

  constructor() {
    /**
     * Sync form when active page changes [cite: 40, 41]
     */
    effect(() => {
      this.form.patchValue({
        title: this.page().title
      }, { emitEvent: false });
    });

    /**
     * Update store on title change [cite: 43]
     */
    this.form.get('title')?.valueChanges.subscribe(newTitle => {
      this._store.updatePage(this.page().id, { title: newTitle });
    });
  }
}