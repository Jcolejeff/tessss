export interface FormDefinition {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly themeId?: string;
  readonly pages: Page[];
  readonly blocks: Record<string, FormBlock>;
  readonly variables: FormVariable[];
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
  | 'radio_boxes' // ✅ Renamed from multiple_choice
  | 'dropdown'
  | 'checkboxes' // ✅ Replacing yes_no with a multi-select checkbox concept
  // Cosmetic
  | 'welcome_screen'
  | 'thank_you_screen';

export interface BaseProperties {
  readonly required: boolean;
}

export interface InputProperties extends BaseProperties {
  readonly placeholder?: string;
}

export interface SelectionProperties extends BaseProperties {
  readonly choices: Array<{ readonly id: string; readonly label: string; readonly value: string }>;
  readonly allowMultipleSelection?: boolean;
  readonly randomize?: boolean;
}

export interface WelcomeScreenProperties extends BaseProperties {
  readonly buttonText?: string;
}

export interface FileUploadProperties extends BaseProperties {
  readonly maxFileSize?: number;
}


export type BlockProperties =
  | InputProperties
  | SelectionProperties
  | WelcomeScreenProperties
  | FileUploadProperties
  | BaseProperties;

export interface BlockContent {
  readonly label: string;
  readonly description?: string;
}

// ... logic interfaces (PageLogicRouter, etc.) stay as they were
export interface PageLogicRouter { fallbackPageId?: string; rules: PageLogicRule[]; }
export interface PageLogicRule { id: string; conditions: LogicCondition[]; action: LogicAction; }
export interface LogicCondition { triggerBlockId: string; operator: string; value: any; }
export type LogicAction = { type: 'jump_to_page'; targetPageId: string };
export interface FormSettings { showProgressBar: boolean; showNavigationArrows: boolean; allowKeyboardNavigation: boolean; }
export interface FormVariable { id: string; name: string; value: number | string; }