import {
  Component,
  input,
  output,
  inject,
  effect,
  untracked,
  linkedSignal,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule, FormBuilder, FormArray, FormGroup } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatDivider } from '@angular/material/divider';

import { BlockProperties, FormBlock, SelectionProperties } from '../../../../../core/models/form.schema';
import { isSelectionBlock } from '../../../../../core/models/form.guards';
import { hasMultipleSelection } from '../../../../../core/models/block-type.utils';

@Component({
  selector: 'app-selection-props-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatIconModule,
    MatButtonModule,
    DragDropModule,
    MatDivider,
  ],
  templateUrl: './selection-props-editor.html',
  styleUrl: './selection-props-editor.scss',
})
export class SelectionPropsEditor {
  readonly block = input.required<FormBlock>();

  readonly propertiesChanged = output<Partial<BlockProperties>>();

  private readonly _fb = inject(FormBuilder);
  private readonly _destroyRef = inject(DestroyRef);

  protected readonly _choicesArray: FormArray = this._fb.array([]);

  protected get typedChoices(): FormGroup[] {
    return this._choicesArray.controls as FormGroup[];
  }

  protected readonly allowMultipleSelection = linkedSignal(() => {
    const block = this.block();
    return isSelectionBlock(block) ? (block.properties.allowMultipleSelection ?? false) : false;
  });

  protected readonly showMultipleToggle = hasMultipleSelection;

  constructor() {
    effect(() => {
      const currentBlock = this.block();
      untracked(() => {
        if (isSelectionBlock(currentBlock)) {
          this._syncChoices(currentBlock.properties);
        }
      });
    });

    this._choicesArray.valueChanges
      .pipe(takeUntilDestroyed(this._destroyRef))
      .subscribe({
        next: (choices) => {
          const block = this.block();
          if (isSelectionBlock(block)) {
            this.propertiesChanged.emit({
              choices: choices.map((c: { id: string; label: string }) => ({
                id: c.id,
                label: c.label,
                value: c.label,
              })),
            });
          }
        },
        error: (err: unknown) => console.error('Choices form changes error:', err),
      });
  }

  onAllowMultipleChange(value: boolean): void {
    this.allowMultipleSelection.set(value);
    this.propertiesChanged.emit({ allowMultipleSelection: value });
  }

  addChoice(): void {
    const id = `choice_${uuidv4()}`;
    this._choicesArray.push(
      this._fb.group({ id: [id], label: ['New Option'], value: ['New Option'] }),
    );
  }

  removeChoice(index: number): void {
    this._choicesArray.removeAt(index);
  }

  reorderChoice(event: CdkDragDrop<unknown[]>): void {
    if (event.previousIndex === event.currentIndex) return;

    const control = this._choicesArray.at(event.previousIndex);
    this._choicesArray.removeAt(event.previousIndex, { emitEvent: false });
    this._choicesArray.insert(event.currentIndex, control);
  }

  private _syncChoices(properties: SelectionProperties): void {
    const newChoices = properties.choices ?? [];
    const currentIds = this._choicesArray.value.map((c: { id: string }) => c.id);
    const newIds = newChoices.map((c) => c.id);

    if (
      currentIds.length === newIds.length &&
      currentIds.every((id: string, i: number) => id === newIds[i])
    )
      return;

    this._choicesArray.clear({ emitEvent: false });
    newChoices.forEach((choice) => {
      this._choicesArray.push(
        this._fb.group({ id: [choice.id], label: [choice.label], value: [choice.value] }),
        { emitEvent: false },
      );
    });
  }
}
