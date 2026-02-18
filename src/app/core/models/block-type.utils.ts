import { BlockType } from './form.schema';
import { BLOCK_DEFINITIONS } from '../registry/block-definition.registry';

export function isInputType(type: BlockType): boolean {
  const def = BLOCK_DEFINITIONS[type];
  return def.category === 'input' && !def.isDateTimeBlock;
}

export function isDateTimeType(type: BlockType): boolean {
  return BLOCK_DEFINITIONS[type].isDateTimeBlock;
}

export function isSelectionType(type: BlockType): boolean {
  return BLOCK_DEFINITIONS[type].category === 'selection';
}

export function hasPlaceholder(type: BlockType): boolean {
  return BLOCK_DEFINITIONS[type].hasPlaceholder;
}

export function hasRequired(type: BlockType): boolean {
  return BLOCK_DEFINITIONS[type].hasRequired;
}

export function hasMultipleSelection(type: BlockType): boolean {
  return BLOCK_DEFINITIONS[type].supportsMultipleSelection;
}
