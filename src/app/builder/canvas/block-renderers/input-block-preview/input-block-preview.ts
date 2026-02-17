import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { FormBlock } from '../../../../core/models/form.schema';

const INPUT_TYPE_MAP: Record<string, string> = {
  short_text: 'text',
  email: 'email',
  phone_number: 'tel',
  number: 'number',
};

const PLACEHOLDER_MAP: Record<string, string> = {
  short_text: 'Type here...',
  long_text: 'Type long answer here...',
  email: 'name@example.com',
  phone_number: '+1 (555) 000-0000',
  number: '0',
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
    const placeholder = props.kind === 'input' ? props.placeholder : undefined;
    return placeholder || PLACEHOLDER_MAP[this.block().type] || 'Type here...';
  }
}
