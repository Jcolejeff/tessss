export interface FormDefinition {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly themeId?: string;
  readonly pages: Page[];
  readonly blocks: Record<string, FormBlock>;
  readonly settings: FormSettings;
}

export interface Page {
  readonly id: string;
  readonly title: string;
  readonly blockIds: string[];
  readonly logic?: PageLogicRouter;
}

export interface FormBlock {
  readonly id: string;
  readonly type: BlockType;
  readonly content: BlockContent;
  readonly properties: BlockProperties;
  readonly parentPageId: string;
}

export type BlockType =
  // Text & Input
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'phone_number'
  | 'number'
  | 'date'
  | 'time' // ✅ Added
  | 'file_upload'
  // Selection
  | 'radio_boxes' // ✅ Renamed
  | 'dropdown'
  | 'checkboxes'
  // Cosmetic
  | 'form_notification';

// =================================================================
// BLOCK PROPERTIES (Discriminated Union)
// =================================================================

/**
 * Common fields shared by all property variants.
 * Not exported — use the concrete variants or `BlockProperties` union.
 */
interface BaseProperties {
  readonly required: boolean;
}

/** Properties for text/number/date/time input blocks. */
export interface InputProperties extends BaseProperties {
  readonly kind: 'input';
  readonly placeholder?: string;
}

/** Properties for radio, checkbox, and dropdown blocks. */
export interface SelectionProperties extends BaseProperties {
  readonly kind: 'selection';
  readonly choices: Array<{ readonly id: string; readonly label: string; readonly value: string }>;
  readonly allowMultipleSelection?: boolean;
  readonly randomize?: boolean;
}

/** Properties for file upload blocks. */
export interface FileUploadProperties extends BaseProperties {
  readonly kind: 'file_upload';
  readonly maxFileSize?: number;
}

/** Properties for display-only blocks (e.g. form_notification). */
export interface CosmeticProperties extends BaseProperties {
  readonly kind: 'cosmetic';
}

/**
 * Discriminated union of all block property variants.
 * Narrow via `properties.kind`.
 */
export type BlockProperties =
  | InputProperties
  | SelectionProperties
  | FileUploadProperties
  | CosmeticProperties;

export interface BlockContent {
  readonly label: string;
}

// =================================================================
// LOGIC ENGINE (Page-level branching)
// =================================================================

export interface PageLogicRouter {
  /** Conditional rules — evaluated in order after page is completed */
  readonly rules: readonly PageLogicRule[];

  /** Default next page if no rules match (falls through to next in array if omitted) */
  readonly fallbackPageId?: string;
}

export interface PageLogicRule {
  readonly id: string;

  /** Compound conditions with AND/OR chaining */
  readonly conditionGroup: ConditionGroup;

  /** Action to take when conditions are met */
  readonly action: PageLogicAction;
}

// ----- Conditions -----

export interface ConditionGroup {
  readonly operator: 'and' | 'or';
  readonly conditions: readonly (Condition | ConditionGroup)[];
}

export interface Condition {
  /** Block whose answer we're checking */
  readonly triggerBlockId: string;
  readonly operator: ConditionOperator;
  readonly value: ConditionValue;
}

export type ConditionOperator =
  | 'is_equal_to'
  | 'is_not_equal_to'
  | 'begins_with'
  | 'ends_with'
  | 'contains'
  | 'does_not_contain'
  | 'is_empty'
  | 'is_not_empty'
  | 'greater_than'
  | 'less_than';

export type ConditionValue = string | number | boolean;

// ----- Actions -----

export type PageLogicAction = { readonly type: 'go_to_page'; readonly destinationPageId: string };

export interface FormSettings {
  readonly showProgressBar: boolean;
}
