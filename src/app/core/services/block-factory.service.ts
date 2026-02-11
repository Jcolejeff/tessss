import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';
import {
  FormBlock,
  BlockType,
  BlockProperties,
  InputProperties,
  SelectionProperties,
  WelcomeScreenProperties,
} from '../models/form.schema';

@Injectable({
  providedIn: 'root'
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
        description: '',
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
      welcome_screen: 'Welcome',
      thank_you_screen: 'Thank You',
      file_upload: 'File Upload',
    };
    return labels[type] || 'New Block';
  }

  private _getDefaultProperties(type: BlockType): BlockProperties {
    const base = { required: false };

    // Grouping logic by property interface
    if (['short_text', 'long_text', 'email', 'phone_number', 'number', 'date', 'file_upload'].includes(type)) {
      return { ...base, placeholder: '' } as InputProperties;
    }

    if (['multiple_choice', 'dropdown', 'yes_no'].includes(type)) {
      return {
        ...base,
        allowMultipleSelection: false,
        randomize: false,
        choices: [
          { id: uuidv4(), label: 'Option 1', value: 'Option 1' },
          { id: uuidv4(), label: 'Option 2', value: 'Option 2' },
        ],
      } as SelectionProperties;
    }

    if (type === 'welcome_screen') {
      return { ...base, buttonText: 'Start' } as WelcomeScreenProperties;
    }
  
    return base;
  }
}