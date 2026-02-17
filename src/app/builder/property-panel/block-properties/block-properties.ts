import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  computed,
  linkedSignal,
} from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

import { BlockContent, BlockProperties, BlockType, FormBlock } from '../../../core/models/form.schema';
import { isBlockRequired, isInputBlock } from '../../../core/models/form.guards';
import {
  hasPlaceholder,
  hasRequired,
  isSelectionType,
} from '../../../core/models/block-type.utils';
import { BLOCK_DEFINITIONS } from '../../../core/registry/block-definition.registry';
import { SelectionPropsEditor } from './editors/selection-props-editor/selection-props-editor';

@Component({
  selector: 'app-block-properties',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule,
    SelectionPropsEditor,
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

  // ============================================
  // OUTPUTS
  // ============================================
  readonly contentChanged = output<Partial<BlockContent>>();
  readonly propertiesChanged = output<Partial<BlockProperties>>();
  readonly typeChanged = output<BlockType>();

  // ============================================
  // LINKED SIGNALS
  // ============================================
  protected readonly label = linkedSignal(() => this.block().content.label);
  protected readonly placeholder = linkedSignal(() => {
    const block = this.block();
    return isInputBlock(block) ? (block.properties.placeholder ?? '') : '';
  });
  protected readonly required = linkedSignal(() => isBlockRequired(this.block()));

  // ============================================
  // COMPUTED
  // ============================================
  protected readonly definitionsArray = computed(() =>
    Object.values(BLOCK_DEFINITIONS).filter((def) => !!def),
  );

  // ============================================
  // TEMPLATE HELPERS — delegate to utility functions
  // ============================================
  protected readonly showPlaceholder = hasPlaceholder;
  protected readonly showRequired = hasRequired;
  protected readonly showSelection = isSelectionType;

  // ============================================
  // ACTIONS
  // ============================================
  onLabelChange(value: string): void {
    this.label.set(value);
    this.contentChanged.emit({ label: value });
  }

  onPlaceholderChange(value: string): void {
    this.placeholder.set(value);
    if (isInputBlock(this.block())) {
      this.propertiesChanged.emit({ placeholder: value });
    }
  }

  onRequiredChange(value: boolean): void {
    this.required.set(value);
    this.propertiesChanged.emit({ required: value });
  }

  changeType(newType: BlockType): void {
    this.typeChanged.emit(newType);
  }

  /** Forwards property changes from SelectionPropsEditor */
  onSelectionPropertiesChanged(changes: Partial<BlockProperties>): void {
    this.propertiesChanged.emit(changes);
  }
}
