import { BlockType } from '../models/form.schema';

export const BLOCK_ICONS: Record<BlockType, string> = {
  short_text: 'short_text',
  long_text: 'notes',
  email: 'email',
  phone_number: 'phone',
  number: '123',
  date: 'event',
  file_upload: 'cloud_upload',
  time: 'schedule',
  dropdown: 'arrow_drop_down_circle',
  checkboxes: 'check_box',
  radio_boxes: 'radio_button_checked',
  form_notification: 'emoji_events',
};

export function getBlockIcon(type: BlockType): string {
  return BLOCK_ICONS[type] || 'widgets';
}