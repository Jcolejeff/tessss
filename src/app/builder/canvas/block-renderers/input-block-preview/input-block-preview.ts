import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { FormBlock } from '../../../../core/models/form.schema';

const INPUT_TYPE_MAP: Record<string, string> = {
  short_text: 'text',
  email: 'email',
  phone_number: 'tel',
  number: 'number',
};

@Component({
  selector: 'app-input-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './input-block-preview.html',
  styleUrl: './input-block-preview.scss',
})
export class InputBlockPreview {
  readonly block = input.required<FormBlock>();

  protected getInputType(): string {
    return INPUT_TYPE_MAP[this.block().type] ?? 'text';
  }

  protected getPlaceholder(): string {
    const props = this.block().properties;
    return props.kind === 'input' ? (props.placeholder ?? '') : '';
  }
}
