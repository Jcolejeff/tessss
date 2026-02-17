import { BlockType } from './form.schema';

/**
 * Capability checks for block types.
 * When adding a new block type, update the relevant sets below.
 */

const INPUT_TYPES: ReadonlySet<BlockType> = new Set([
  'short_text', 'long_text', 'email', 'phone_number', 'number',
]);

const DATE_TIME_TYPES: ReadonlySet<BlockType> = new Set([
  'date', 'time',
]);

const SELECTION_TYPES: ReadonlySet<BlockType> = new Set([
  'radio_boxes', 'checkboxes', 'dropdown',
]);

const MULTI_SELECTION_TYPES: ReadonlySet<BlockType> = new Set([
  'checkboxes', 'dropdown',
]);

const PLACEHOLDER_TYPES: ReadonlySet<BlockType> = new Set([
  'short_text', 'long_text', 'email',
]);

const REQUIRED_EXCLUDED_TYPES: ReadonlySet<BlockType> = new Set([
  'form_notification',
]);

export function isInputType(type: BlockType): boolean {
  return INPUT_TYPES.has(type);
}

export function isDateTimeType(type: BlockType): boolean {
  return DATE_TIME_TYPES.has(type);
}

export function isSelectionType(type: BlockType): boolean {
  return SELECTION_TYPES.has(type);
}

export function hasPlaceholder(type: BlockType): boolean {
  return PLACEHOLDER_TYPES.has(type);
}

export function hasRequired(type: BlockType): boolean {
  return !REQUIRED_EXCLUDED_TYPES.has(type);
}

export function hasMultipleSelection(type: BlockType): boolean {
  return MULTI_SELECTION_TYPES.has(type);
}
