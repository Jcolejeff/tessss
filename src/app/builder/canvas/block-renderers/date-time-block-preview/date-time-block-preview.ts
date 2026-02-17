import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormBlock } from '../../../../core/models/form.schema';

@Component({
  selector: 'app-date-time-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  templateUrl: './date-time-block-preview.html',
  styleUrl: './date-time-block-preview.scss',
})
export class DateTimeBlockPreview {
  readonly block = input.required<FormBlock>();
}
