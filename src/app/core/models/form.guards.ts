import { FormBlock, SelectionProperties, BaseProperties } from './form.schema';

/**
 * Narrowing Type Guard for Selection-based blocks.
 * Covers: 'multiple_choice', 'dropdown', 'yes_no'.
 * This allows safe access to 'block.properties.choices' in templates.
 */
export function isSelectionBlock(
  block: FormBlock,
): block is FormBlock & { properties: SelectionProperties } {
  const selectionTypes = ['multiple_choice', 'dropdown', 'yes_no'];
  return selectionTypes.includes(block.type);
}

/**
 * Helper to safely check 'required' status.
 * Since all properties in the union now derive from BaseProperties,
 * we use a safe cast to access the shared 'required' field.
 */
export function isBlockRequired(block: FormBlock): boolean {
  return (block.properties as BaseProperties).required ?? false;
}
