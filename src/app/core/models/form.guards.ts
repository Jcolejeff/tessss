import { FormBlock, SelectionProperties, InputProperties } from './form.schema';

/**
 * Narrowing Type Guard for Selection-based blocks.
 * Uses the `kind` discriminant for compile-time narrowing.
 */
export function isSelectionBlock(
  block: FormBlock,
): block is FormBlock & { properties: SelectionProperties } {
  return block.properties.kind === 'selection';
}

/**
 * Narrowing Type Guard for Input-based blocks.
 * Uses the `kind` discriminant for compile-time narrowing.
 */
export function isInputBlock(
  block: FormBlock,
): block is FormBlock & { properties: InputProperties } {
  return block.properties.kind === 'input';
}

/**
 * Helper to safely check 'required' status.
 * All property variants include `required`, so no cast needed.
 */
export function isBlockRequired(block: FormBlock): boolean {
  return block.properties.required ?? false;
}
