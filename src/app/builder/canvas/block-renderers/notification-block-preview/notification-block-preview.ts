import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { FormBlock } from '../../../../core/models/form.schema';

@Component({
  selector: 'app-notification-block-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-block-preview.html',
  styleUrl: './notification-block-preview.scss',
})
export class NotificationBlockPreview {
  readonly block = input.required<FormBlock>();
}
