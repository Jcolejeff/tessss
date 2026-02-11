import { BlockType } from '../models/form.schema';

export interface BlockDefinition {
  readonly type: BlockType;
  readonly label: string;
  readonly icon: string;
  readonly category: 'input' | 'selection' | 'cosmetic';
}

export const BLOCK_DEFINITIONS: Readonly<Record<BlockType, BlockDefinition>> = {
  // Text & Input
  short_text: { type: 'short_text', label: 'Short Text', icon: 'short_text', category: 'input' },
  long_text: { type: 'long_text', label: 'Long Text', icon: 'notes', category: 'input' },
  email: { type: 'email', label: 'Email', icon: 'email', category: 'input' },
  phone_number: { type: 'phone_number', label: 'Phone Number', icon: 'phone', category: 'input' },
  number: { type: 'number', label: 'Number', icon: 'pin', category: 'input' },
  date: { type: 'date', label: 'Date', icon: 'calendar_today', category: 'input' },
  time: { type: 'time', label: 'Time', icon: 'schedule', category: 'input' },
  file_upload: { type: 'file_upload', label: 'File Upload', icon: 'cloud_upload', category: 'input' },

  // Selection
  radio_boxes: { type: 'radio_boxes', label: 'Radio Boxes', icon: 'radio_button_checked', category: 'selection' },
  dropdown: { type: 'dropdown', label: 'Dropdown', icon: 'arrow_drop_down_circle', category: 'selection' },
  checkboxes: { type: 'checkboxes', label: 'Checkboxes', icon: 'check_box', category: 'selection' },

  // Cosmetic
  welcome_screen: { type: 'welcome_screen', label: 'Welcome', icon: 'start', category: 'cosmetic' },
  thank_you_screen: { type: 'thank_you_screen', label: 'Thank You', icon: 'celebration', category: 'cosmetic' }
};