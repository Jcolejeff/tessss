import { BlockType } from '../models/form.schema';

export const BLOCK_ICONS: Record<BlockType, string> = {
  // Input Types
  short_text: 'short_text',
  long_text: 'notes',
  email: 'email',
  phone_number: 'phone',
  number: '123',
  date: 'event',
  file_upload: 'cloud_upload',
  time: 'schedule',

  // Selection Types
  dropdown: 'arrow_drop_down_circle',
  checkboxes: 'check_box',
  radio_boxes: 'radio_button_checked',

  // Cosmetic Flow
  welcome_screen: 'home',
  thank_you_screen: 'emoji_events',
};

/**
 * Helper function to get icon with fallback
 */
export function getBlockIcon(type: BlockType): string {
  return BLOCK_ICONS[type] || 'widgets';
}