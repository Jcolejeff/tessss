import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormBlock, SelectionProperties } from '../../../../core/models/form.schema';

@Component({
  selector: 'app-selection-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  templateUrl: './selection-block-preview.html',
  styleUrl: './selection-block-preview.scss',
})
export class SelectionBlockPreview {
  readonly block = input.required<FormBlock>();

  protected getChoices(): SelectionProperties['choices'] {
    const props = this.block().properties;
    return props.kind === 'selection' ? props.choices : [];
  }
}
