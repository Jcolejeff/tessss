import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { ConditionValue } from '../core/models/form.schema';
import { FormStoreService } from '../core/services/form-store.service';
import { LogicEvaluatorService } from '../core/services/logic-evaluator.service';
import { BlockRunnerComponent } from './block-runner/block-runner';

@Component({
  selector: 'app-form-runner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    BlockRunnerComponent,
  ],
  templateUrl: './form-runner.html',
  styleUrl: './form-runner.scss',
})
export class FormRunnerComponent {
  private readonly _store = inject(FormStoreService);
  private readonly _logicEvaluator = inject(LogicEvaluatorService);
  private readonly _fb = inject(FormBuilder);

  // ============================================
  // DATA STATE
  // ============================================
  readonly form = this._store.form;

  // ============================================
  // NAVIGATION STATE
  // ============================================
  readonly currentPageId = signal<string | null>(null);
  readonly history = signal<string[]>([]);
  readonly isSubmitting = signal(false);
  readonly isComplete = signal(false);

  /** Global answers persisted across pages */
  readonly answers = signal<Record<string, ConditionValue | string[]>>({});

  /** Reactive form for the current page */
  readonly pageForm = signal<FormGroup>(this._fb.group({}));

  // ============================================
  // COMPUTED
  // ============================================
  readonly currentPage = computed(() => {
    const id = this.currentPageId();
    if (!id) return null;
    return this.form().pages.find((p) => p.id === id) ?? null;
  });

  readonly currentBlocks = computed(() => {
    const page = this.currentPage();
    if (!page) return [];
    return page.blockIds.map((id) => this.form().blocks[id]).filter((b) => !!b);
  });

  readonly progress = computed(() => {
    const pages = this.form().pages;
    const currentId = this.currentPageId();
    if (this.isComplete()) return 100;
    if (!currentId || pages.length === 0) return 0;

    const idx = pages.findIndex((p) => p.id === currentId);
    return Math.round((idx / pages.length) * 100);
  });

  readonly hasHistory = computed(() => this.history().length > 0);

  // ============================================
  // INITIALIZATION
  // ============================================
  constructor() {
    const pages = this.form().pages;
    if (pages.length > 0) {
      this.currentPageId.set(pages[0].id);
      this._setupPageForm(pages[0].id);
    }
  }

  // ============================================
  // ACTIONS
  // ============================================
  onNext(): void {
    const form = this.pageForm();
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    const page = this.currentPage();
    if (!page) return;

    // 1. Capture answers
    this.answers.update((prev) => ({ ...prev, ...form.value }));

    // 2. Calculate next page
    const nextPageId = this._logicEvaluator.getNextPageId(page, this.answers(), this.form().pages);

    // 3. Navigate
    if (nextPageId) {
      this.history.update((h) => [...h, page.id]);
      this.currentPageId.set(nextPageId);
      this._setupPageForm(nextPageId);
    } else {
      this._submitForm();
    }
  }

  onBack(): void {
    const hist = this.history();
    if (hist.length === 0) return;

    const prevPageId = hist[hist.length - 1];
    this.history.update((h) => h.slice(0, -1));

    this.currentPageId.set(prevPageId);
    this._setupPageForm(prevPageId);
  }

  resetForm(): void {
    this.answers.set({});
    this.history.set([]);
    this.isComplete.set(false);
    this.isSubmitting.set(false);

    const pages = this.form().pages;
    if (pages.length > 0) {
      this.currentPageId.set(pages[0].id);
      this._setupPageForm(pages[0].id);
    }
  }

  // ============================================
  // PRIVATE
  // ============================================
  private _setupPageForm(pageId: string): void {
    const page = this.form().pages.find((p) => p.id === pageId);
    if (!page) return;

    const group: Record<string, [unknown, ValidatorFn[]]> = {};
    const currentAnswers = this.answers();

    page.blockIds.forEach((blockId) => {
      const block = this.form().blocks[blockId];
      if (!block) return;
      if (block.type === 'form_notification') return;

      const validators: ValidatorFn[] = [];

      if (block.type === 'checkboxes') {
        const val = currentAnswers[blockId] ?? [];
        if (block.properties.required) {
          validators.push(FormRunnerComponent._requireNonEmptyArray);
        }
        group[blockId] = [val, validators];
        return;
      }

      const val = currentAnswers[blockId] ?? null;

      if (block.properties.required) {
        validators.push(Validators.required);
      }

      if (block.type === 'email') {
        validators.push(Validators.email);
      }

      group[blockId] = [val, validators];
    });

    this.pageForm.set(this._fb.group(group));
  }

  private static _requireNonEmptyArray(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    return Array.isArray(value) && value.length > 0 ? null : { required: true };
  }

  private _submitForm(): void {
    this.isSubmitting.set(true);

    // TODO(#submit): Replace with real submission API call
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.isComplete.set(true);
    }, 1000);
  }
}
