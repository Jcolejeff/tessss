import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BlockType } from '../../../core/models/form.schema';
import { BLOCK_DEFINITIONS } from '../../../core/registry/block-definition.registry';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-block-picker-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [MatDialogModule, MatIconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './block-picker-modal.html',
  styleUrl: './block-picker-modal.scss',
})
export class BlockPickerModal {
  private readonly _dialogRef = inject(MatDialogRef<BlockPickerModal>);
  protected readonly definitions = BLOCK_DEFINITIONS;

  protected readonly categories: { name: string; keys: BlockType[] }[] = [
    {
      name: 'Text & Input',
      keys: [
        'short_text',
        'long_text',
        'email',
        'phone_number',
        'number',
        'date',
        'file_upload',
        'time',
      ],
    },
    {
      name: 'Selection',
      keys: ['checkboxes', 'radio_boxes', 'dropdown'],
    },
    {
      name: 'Screens',
      keys: ['form_notification'],
    },
  ];

  selectType(type: BlockType): void {
    this._dialogRef.close(type);
  }
}
