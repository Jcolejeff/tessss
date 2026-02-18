import { v4 as uuidv4 } from 'uuid';
import {
  BlockType,
  BlockProperties,
  InputProperties,
  SelectionProperties,
  FileUploadProperties,
  CosmeticProperties,
} from '../models/form.schema';

export interface BlockDefinition {
  readonly type: BlockType;
  readonly label: string;
  readonly icon: string;
  readonly category: 'input' | 'selection' | 'cosmetic';
  readonly displayCategory: string;
  readonly isDateTimeBlock: boolean;
  readonly hasPlaceholder: boolean;
  readonly hasRequired: boolean;
  readonly supportsMultipleSelection: boolean;
  readonly createDefaultProperties: () => BlockProperties;
}

export interface PickerCategory {
  readonly name: string;
  readonly keys: readonly BlockType[];
}

export function getPickerCategories(): readonly PickerCategory[] {
  const groups = new Map<string, BlockType[]>();
  for (const def of Object.values(BLOCK_DEFINITIONS)) {
    const group = groups.get(def.displayCategory) ?? [];
    group.push(def.type);
    groups.set(def.displayCategory, group);
  }
  return Array.from(groups.entries()).map(([name, keys]) => ({ name, keys }));
}

const inputProps = (placeholder: string): InputProperties => ({
  kind: 'input',
  required: false,
  placeholder,
});

const selectionProps = (allowMultipleSelection: boolean): SelectionProperties => ({
  kind: 'selection',
  required: false,
  allowMultipleSelection,
  choices: [
    { id: uuidv4(), label: 'Option 1', value: 'Option 1' },
    { id: uuidv4(), label: 'Option 2', value: 'Option 2' },
  ],
});

export const BLOCK_DEFINITIONS: Readonly<Record<BlockType, BlockDefinition>> = {
  short_text: {
    type: 'short_text',
    label: 'Short Text',
    icon: 'short_text',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: true,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('Type here...'),
  },
  long_text: {
    type: 'long_text',
    label: 'Long Text',
    icon: 'notes',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: true,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('Type your answer here...'),
  },
  email: {
    type: 'email',
    label: 'Email',
    icon: 'email',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: true,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('name@example.com'),
  },
  phone_number: {
    type: 'phone_number',
    label: 'Phone Number',
    icon: 'phone',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('+1 (555) 000-0000'),
  },
  number: {
    type: 'number',
    label: 'Number',
    icon: 'pin',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('0'),
  },
  date: {
    type: 'date',
    label: 'Date',
    icon: 'calendar_today',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: true,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps('Select a date'),
  },
  time: {
    type: 'time',
    label: 'Time',
    icon: 'schedule',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: true,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => inputProps(''),
  },
  file_upload: {
    type: 'file_upload',
    label: 'File Upload',
    icon: 'cloud_upload',
    category: 'input',
    displayCategory: 'Text & Input',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: (): FileUploadProperties => ({ kind: 'file_upload', required: false }),
  },

  radio_boxes: {
    type: 'radio_boxes',
    label: 'Radio Boxes',
    icon: 'radio_button_checked',
    category: 'selection',
    displayCategory: 'Selection',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: false,
    createDefaultProperties: () => selectionProps(false),
  },
  dropdown: {
    type: 'dropdown',
    label: 'Dropdown',
    icon: 'arrow_drop_down_circle',
    category: 'selection',
    displayCategory: 'Selection',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: true,
    createDefaultProperties: () => selectionProps(false),
  },
  checkboxes: {
    type: 'checkboxes',
    label: 'Checkboxes',
    icon: 'check_box',
    category: 'selection',
    displayCategory: 'Selection',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: true,
    supportsMultipleSelection: true,
    createDefaultProperties: () => selectionProps(true),
  },

  form_notification: {
    type: 'form_notification',
    label: 'Form Notification',
    icon: 'celebration',
    category: 'cosmetic',
    displayCategory: 'Screens',
    isDateTimeBlock: false,
    hasPlaceholder: false,
    hasRequired: false,
    supportsMultipleSelection: false,
    createDefaultProperties: (): CosmeticProperties => ({ kind: 'cosmetic', required: false }),
  },
};
