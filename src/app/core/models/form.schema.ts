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
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'phone_number'
  | 'number'
  | 'date'
  | 'time'
  | 'file_upload'
  | 'radio_boxes'
  | 'dropdown'
  | 'checkboxes'
  | 'form_notification';


interface BaseProperties {
  readonly required: boolean;
}

export interface InputProperties extends BaseProperties {
  readonly kind: 'input';
  readonly placeholder?: string;
}

export interface SelectionProperties extends BaseProperties {
  readonly kind: 'selection';
  readonly choices: Array<{ readonly id: string; readonly label: string; readonly value: string }>;
  readonly allowMultipleSelection?: boolean;
  readonly randomize?: boolean;
}

export interface FileUploadProperties extends BaseProperties {
  readonly kind: 'file_upload';
  readonly maxFileSize?: number;
}

export interface CosmeticProperties extends BaseProperties {
  readonly kind: 'cosmetic';
}


export type BlockProperties =
  | InputProperties
  | SelectionProperties
  | FileUploadProperties
  | CosmeticProperties;

export interface BlockContent {
  readonly label: string;
}

export interface PageLogicRouter {
  readonly rules: readonly PageLogicRule[];

  readonly fallbackPageId?: string;
}

export interface PageLogicRule {
  readonly id: string;
  readonly conditionGroup: ConditionGroup;
  readonly action: PageLogicAction;
}


export interface ConditionGroup {
  readonly operator: 'and' | 'or';
  readonly conditions: readonly Condition[];
}

export interface Condition {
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


export type PageLogicAction = { readonly type: 'go_to_page'; readonly destinationPageId: string };

export interface FormSettings {
  readonly showProgressBar: boolean;
}
