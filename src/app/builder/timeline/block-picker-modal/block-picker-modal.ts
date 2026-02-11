import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BlockType } from '../../../core/models/form.schema';
import { BLOCK_DEFINITIONS } from '../../../core/registry/block-definition.registry';

@Component({
  selector: 'app-block-picker-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './block-picker-modal.html',
  styleUrl: './block-picker-modal.scss'
})
export class BlockPickerModal {
  private readonly _dialogRef = inject(MatDialogRef<BlockPickerModal>);
  protected readonly definitions = BLOCK_DEFINITIONS;

  protected readonly categories: { name: string; keys: BlockType[] }[] = [
    { 
      name: 'Text & Input', 
      keys: ['short_text', 'long_text', 'email', 'phone_number', 'number', 'date', 'file_upload','time'] 
    },
    { 
      name: 'Selection', 
      keys: ['checkboxes', 'radio_boxes', 'dropdown',] 
    },
    { 
      name: 'Screens', 
      keys: ['welcome_screen', 'thank_you_screen'] 
    }
  ];

  selectType(type: BlockType): void {
    this._dialogRef.close(type);
  }
}