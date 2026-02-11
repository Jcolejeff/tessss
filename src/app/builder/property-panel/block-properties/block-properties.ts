import { Component, input, inject, effect, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  FormControl,
} from '@angular/forms';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

import {
  BlockType,
  FormBlock,
  SelectionProperties,
  InputProperties,
} from '../../../core/models/form.schema';
import { FormStoreService } from '../../../core/services/form-store.service';
import { isBlockRequired, isSelectionBlock } from '../../../core/models/form.guards';
import { BLOCK_DEFINITIONS } from '../../../core/registry/block-definition.registry';

@Component({
  selector: 'app-block-properties',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatIcon,
    MatSelectModule,
    MatOptionModule,
  ],
  providers: [
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline', subscriptSizing: 'dynamic' },
    },
  ],
  templateUrl: './block-properties.html',
  styleUrl: './block-properties.scss',
})
export class BlockPropertiesComponent {
  readonly block = input.required<FormBlock>();

  private readonly _fb = inject(FormBuilder);
  private readonly _store = inject(FormStoreService);

  protected readonly form: FormGroup = this._fb.group({
    label: [''],
    placeholder: [''],
    required: [false],
    buttonText: [''],
    choices: this._fb.array([]),
  });

  protected readonly definitionsArray = computed(() =>
    Object.values(BLOCK_DEFINITIONS).filter((def) => !!def),
  );

  get choicesArray() {
    return this.form.get('choices') as FormArray;
  }

  constructor() {
    /**
     * ✅ FIX: Properly syncs the form based on Lean Schema structure
     */
    effect(() => {
      const currentBlock = this.block();
      const props = currentBlock.properties as any;

      // Sync basic fields
      this.form.patchValue(
        {
          label: currentBlock.content.label,
          placeholder: props.placeholder ?? '',
          required: isBlockRequired(currentBlock),
          buttonText: props.buttonText ?? '',
        },
        { emitEvent: false },
      );

      // Sync Choices for selection blocks
      if (isSelectionBlock(currentBlock)) {
        this._syncChoices(currentBlock.properties as SelectionProperties);
      }
    });

    /**
     * Handle local form changes and update store
     */
    this.form.valueChanges.subscribe((values) => {
      this._updateStore(values);
    });
  }

  private _updateStore(values: any): void {
    const currentBlock = this.block();

    // 1. Build Properties based on lean interfaces
    const updatedProperties: any = {
      ...currentBlock.properties,
      required: values.required,
    };

    if (values.placeholder !== undefined) updatedProperties.placeholder = values.placeholder;
    if (values.buttonText !== undefined) updatedProperties.buttonText = values.buttonText;

    // 2. Map choices back to schema
    if (isSelectionBlock(currentBlock) && values.choices) {
      updatedProperties.choices = values.choices.map((c: any) => ({
        id: c.id,
        label: c.label,
        value: c.label,
      }));
    }

    // 3. Update Store
    this._store.updateBlock(currentBlock.id, {
      content: {
        ...currentBlock.content,
        label: values.label,
      },
      properties: updatedProperties,
    });
  }

  private _syncChoices(properties: SelectionProperties): void {
    // Avoid infinite loops by checking if the values are actually different
    const currentChoices = this.choicesArray.value;
    const newChoices = properties.choices || [];

    if (JSON.stringify(currentChoices) === JSON.stringify(newChoices)) return;

    this.choicesArray.clear({ emitEvent: false });
    newChoices.forEach((choice) => {
      this.choicesArray.push(
        this._fb.group({
          id: [choice.id],
          label: [choice.label],
          value: [choice.value],
        }),
        { emitEvent: false },
      );
    });
  }

  addChoice(): void {
    const id = `choice_${Math.random().toString(36).substring(2, 9)}`;
    this.choicesArray.push(
      this._fb.group({
        id: [id],
        label: ['New Option'],
        value: ['New Option'],
      }),
    );
  }

  removeChoice(index: number): void {
    this.choicesArray.removeAt(index);
  }

  changeType(newType: BlockType): void {
    this._store.changeBlockType(this.block().id, newType);
  }
}
