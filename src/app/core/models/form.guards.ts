import { FormBlock, SelectionProperties, InputProperties } from './form.schema';


export function isSelectionBlock(
  block: FormBlock,
): block is FormBlock & { properties: SelectionProperties } {
  return block.properties.kind === 'selection';
}


export function isInputBlock(
  block: FormBlock,
): block is FormBlock & { properties: InputProperties } {
  return block.properties.kind === 'input';
}

export function isBlockRequired(block: FormBlock): boolean {
  return block.properties.required ?? false;
}
