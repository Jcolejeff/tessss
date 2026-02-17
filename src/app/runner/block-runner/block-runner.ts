import {
  Component,
  input,
  computed,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ReactiveFormsModule, FormGroupDirective } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

import {
  FormBlock,
  InputProperties,
  SelectionProperties,
  FileUploadProperties,
} from '../../core/models/form.schema';

@Component({
  selector: 'app-block-runner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatInputModule,
    MatFormFieldModule,
    MatRadioModule,
    MatSelectModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
  ],
  templateUrl: './block-runner.html',
  styleUrl: './block-runner.scss',
})
export class BlockRunnerComponent {
  readonly block = input.required<FormBlock>();

  private readonly _parentForm = inject(FormGroupDirective);

  // ============================================
  // COMPUTED
  // ============================================

  protected readonly formGroup = computed(() => this._parentForm.form);

  protected readonly isRequired = computed(() =>
    this.block().properties.required ?? false,
  );

  protected readonly inputProps = computed<InputProperties>(() => {
    const props = this.block().properties;
    if (props.kind === 'input') return props;
    return { kind: 'input', required: false } satisfies InputProperties;
  });

  protected readonly selectionProps = computed<SelectionProperties>(() => {
    const props = this.block().properties;
    if (props.kind === 'selection') return props;
    return { kind: 'selection', required: false, choices: [] } satisfies SelectionProperties;
  });

  protected readonly fileProps = computed<FileUploadProperties>(() => {
    const props = this.block().properties;
    if (props.kind === 'file_upload') return props;
    return { kind: 'file_upload', required: false } satisfies FileUploadProperties;
  });

  // ============================================
  // ACTIONS
  // ============================================

  /** Returns whether a specific checkbox choice is currently selected. */
  isCheckboxSelected(choiceLabel: string): boolean {
    const val = this._parentForm.form.get(this.block().id)?.value;
    return Array.isArray(val) && val.includes(choiceLabel);
  }

  /** Toggles a checkbox choice on or off, respecting the allowMultipleSelection setting. */
  onCheckboxToggle(choiceLabel: string, checked: boolean): void {
    const control = this._parentForm.form.get(this.block().id);
    if (!control) return;

    const allowMultiple = this.selectionProps().allowMultipleSelection ?? false;

    let next: string[];
    if (checked) {
      next = allowMultiple
        ? [...(Array.isArray(control.value) ? control.value : []), choiceLabel]
        : [choiceLabel];
    } else {
      next = (Array.isArray(control.value) ? control.value : []).filter(
        (v: string) => v !== choiceLabel,
      );
    }

    control.setValue(next);
    control.markAsTouched();
  }
}
