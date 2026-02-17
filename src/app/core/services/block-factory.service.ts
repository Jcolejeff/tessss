import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import {
  FormBlock,
  BlockType,
  BlockProperties,
  InputProperties,
  SelectionProperties,
  FileUploadProperties,
  CosmeticProperties,
} from '../models/form.schema';

@Injectable({
  providedIn: 'root',
})
export class BlockFactoryService {
  /**
   * Creates a pristine Block instance with correct default properties for its type.
   */
  createBlock(type: BlockType, parentPageId: string): FormBlock {
    return {
      id: `block_${uuidv4()}`,
      type,
      parentPageId,
      content: {
        label: this._getDefaultLabel(type),
      },
      properties: this._getDefaultProperties(type),
    };
  }

  private _getDefaultLabel(type: BlockType): string {
    const labels: Record<BlockType, string> = {
      short_text: 'Short Text',
      long_text: 'Long Text',
      email: 'Email Address',
      phone_number: 'Phone Number',
      number: 'Number',
      date: 'Date',
      dropdown: 'Dropdown',
      checkboxes: 'Checkboxes',
      radio_boxes: 'Radio Boxes',
      time: 'Time',
      form_notification: 'Form Notification',
      file_upload: 'File Upload',
    };
    return labels[type] || 'New Block';
  }

  private _getDefaultProperties(type: BlockType): BlockProperties {
    // Input types — each gets a sensible default placeholder
    const inputPlaceholders: Partial<Record<BlockType, string>> = {
      short_text: 'Type here...',
      long_text: 'Type your answer here...',
      email: 'name@example.com',
      phone_number: '+1 (555) 000-0000',
      number: '0',
      date: 'Select a date',
      time: '',
    };

    if (type in inputPlaceholders) {
      return {
        kind: 'input',
        required: false,
        placeholder: inputPlaceholders[type] ?? '',
      } satisfies InputProperties;
    }

    if (['radio_boxes', 'checkboxes', 'dropdown'].includes(type)) {
      return {
        kind: 'selection',
        required: false,
        allowMultipleSelection: type === 'checkboxes',
        choices: [
          { id: uuidv4(), label: 'Option 1', value: 'Option 1' },
          { id: uuidv4(), label: 'Option 2', value: 'Option 2' },
        ],
      } satisfies SelectionProperties;
    }

    if (type === 'file_upload') {
      return {
        kind: 'file_upload',
        required: false,
      } satisfies FileUploadProperties;
    }

    // Cosmetic blocks (form_notification)
    return {
      kind: 'cosmetic',
      required: false,
    } satisfies CosmeticProperties;
  }
}
