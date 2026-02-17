# Evona Form Builder -- Architecture Documentation

## 1. Overview

The **Evona Form Builder** is an Angular-based application for creating, editing, previewing, and managing multi-page forms with conditional branching logic. It is built on:

- **Angular 21+** (standalone components, signals, `input()`/`output()`)
- **Angular Material 3** (theming, form fields, dialogs, icons, CDK drag-drop)
- **TypeScript** (strict mode, readonly interfaces, union types)
- **RxJS** (auto-save, dialog flows, reactive subscriptions)
- **localStorage** (mock persistence layer, designed to be swapped for HTTP)

### What the app does

1. **Form List** (`/`) -- Browse all forms, see page/block counts, create new forms
2. **Form Builder** (`/edit/:id`) -- Three-panel editor: Timeline (pages & blocks), Canvas (live preview), Property Panel (settings)
3. **Form Runner** (`/preview/:id`) -- Execute a form as an end user with validation, branching, and submission

---

## 2. Folder Structure

```
src/app/
|
|-- app.ts                          Root component (toolbar + router-outlet)
|-- app.html                        App shell template
|-- app.scss                        App shell styles
|-- app.routes.ts                   Route definitions (3 routes)
|-- app.config.ts                   Application providers (router, animations)
|
|-- core/                           Shared business logic, types, services
|   |-- models/
|   |   |-- form.schema.ts          All data interfaces (FormDefinition, Page, FormBlock, etc.)
|   |   |-- form.guards.ts          Type guard functions (isSelectionBlock, isInputBlock, etc.)
|   |   |-- block-type.utils.ts     Block type capability checks (isInputType, hasPlaceholder, etc.)
|   |   |-- form-collection.types.ts  FormSummary interface for list views
|   |
|   |-- services/
|   |   |-- mock-data.service.ts    localStorage persistence (mock backend)
|   |   |-- form-data.service.ts    Data access layer (wraps MockDataService, emits updated$)
|   |   |-- form-store.service.ts   Central state management (signals, auto-save, CRUD)
|   |   |-- form-list.service.ts    Collection service for form list (auto-refresh)
|   |   |-- block-factory.service.ts  Factory for creating blocks with defaults
|   |   |-- logic-validator.service.ts  Graph validation (cycle detection, unreachable pages)
|   |   |-- logic-evaluator.service.ts  Runtime logic evaluation (branching conditions)
|   |
|   |-- resolvers/
|   |   |-- form.resolver.ts        Pre-loads a single form before /edit or /preview
|   |   |-- form-list.resolver.ts   Pre-loads form summaries before /
|   |
|   |-- registry/
|       |-- block-definition.registry.ts  BlockDefinition metadata (type, label, icon, category)
|       |-- block-icons.registry.ts       BlockType -> Material icon mapping
|
|-- form-list/                      Form listing feature
|   |-- form-list.ts                Component (delegates to FormListService)
|   |-- form-list.html              Card grid template
|   |-- form-list.scss              Responsive grid styles
|
|-- builder/                        Form editor feature
|   |-- builder-shell/
|   |   |-- builder-shell.ts        Root editor component (orchestrates 3 panels)
|   |   |-- builder-shell.html      Action bar + workspace layout
|   |   |-- builder-shell.scss      3-column flex layout
|   |
|   |-- timeline/                   Left sidebar -- page & block list
|   |   |-- timeline.ts             Drag-drop page/block management
|   |   |-- timeline.html           Page list with nested block lists
|   |   |-- timeline.scss           Sidebar styles
|   |   |-- block-picker-modal/
|   |       |-- block-picker-modal.ts    Modal for choosing block type
|   |       |-- block-picker-modal.html  Categorized block grid
|   |       |-- block-picker-modal.scss  Grid styles
|   |
|   |-- canvas/                     Center panel -- form preview
|   |   |-- canvas.ts               Block rendering, selection, auto-scroll
|   |   |-- canvas.html             Block cards with inline editing
|   |   |-- canvas.scss             Card styles, mock input previews
|   |   |-- block-renderers/
|   |       |-- input-block-preview/        Renders text/email/phone/number inputs
|   |       |-- date-time-block-preview/    Renders date/time with icons
|   |       |-- selection-block-preview/    Renders radio/checkbox/dropdown
|   |       |-- file-block-preview/         Renders file upload
|   |       |-- notification-block-preview/ Renders cosmetic notification
|   |
|   |-- property-panel/             Right sidebar -- settings
|   |   |-- property-panel.ts       Orchestrator (shows block or page properties)
|   |   |-- property-panel.html     Conditional rendering
|   |   |-- property-panel.scss     Panel layout
|   |   |-- block-properties/
|   |   |   |-- block-properties.ts      Edits block type, label, placeholder, required
|   |   |   |-- block-properties.html    Form fields for block settings
|   |   |   |-- block-properties.scss    Field layout
|   |   |   |-- editors/
|   |   |       |-- selection-props-editor/
|   |   |           |-- selection-props-editor.ts    Edits choices, drag-drop reorder
|   |   |           |-- selection-props-editor.html  Choice list with add/remove
|   |   |           |-- selection-props-editor.scss  Draggable choice styles
|   |   |-- page-properties/
|   |       |-- page-properties.ts       Edits page title, opens logic editor
|   |       |-- page-properties.html     Title input + logic section
|   |       |-- page-properties.scss     Section layout
|   |
|   |-- page-logic-editor/          Modal for editing branching rules
|   |   |-- page-logic-editor.ts    Rule/condition CRUD, cycle detection, validation
|   |   |-- page-logic-editor.html  Accordion rules with condition builder
|   |   |-- page-logic-editor.scss  Expansion panel + condition styles
|   |
|   |-- form-settings-modal/        Modal for form-level settings
|   |   |-- form-settings-modal.ts  Title + progress bar toggle
|   |   |-- form-settings-modal.html  Settings form
|   |   |-- form-settings-modal.scss  Option layout
|   |
|   |-- branching-overview/         Modal for visualizing form flow
|   |   |-- branching-overview.ts   Computed edges, cycle highlighting
|   |   |-- branching-overview.html Node graph with colored edges
|   |   |-- branching-overview.scss Flow visualization styles
|   |
|   |-- shared/
|       |-- inline-edit/
|       |   |-- inline-edit.ts      Click-to-edit text component
|       |   |-- inline-edit.html    View/edit mode toggle
|       |   |-- inline-edit.scss    Input/span styles
|       |-- confirm-dialog/
|           |-- confirm-dialog.ts   Generic yes/no confirmation dialog
|
|-- runner/                         Form preview/execution feature
    |-- form-runner.ts              Page navigation, validation, answer collection
    |-- form-runner.html            Progress bar, block rendering, navigation buttons
    |-- form-runner.scss            Card layout, completion screen
    |-- block-runner/
        |-- block-runner.ts         Renders individual blocks with form controls
        |-- block-runner.html       Switch for all 12 block types
        |-- block-runner.scss       Block input styles
```

---

## 3. Application Shell

**File:** `app.ts`

The root `App` component provides the global layout:

```
+------------------------------------------+
|  [mat-toolbar]  Evona Form Builder       |  <-- header (fixed)
+------------------------------------------+
|                                          |
|           <router-outlet />              |  <-- app-content (flex: 1)
|                                          |
+------------------------------------------+
```

- The toolbar contains a home link (`routerLink="/"`) with the app icon and name.
- `app-content` fills the remaining viewport height (`flex: 1`, `overflow-y: auto`).
- The router outlet renders one of three feature components based on the active route.

---

## 4. Route Map

**File:** `app.routes.ts`

| Path | Component | Resolver | Description |
|---|---|---|---|
| `/` | `FormListComponent` | `formListResolver` | Lists all forms with page/block counts |
| `/edit/:id` | `BuilderShell` | `formResolver` | Three-panel form editor |
| `/preview/:id` | `FormRunnerComponent` (lazy) | `formResolver` | Executes the form as an end user |

### Resolver: `formResolver` (`core/resolvers/form.resolver.ts`)

Called before `/edit/:id` and `/preview/:id` routes activate.

1. Calls `store.resetState()` immediately to prevent stale data flash.
2. Fetches the form via `FormDataService.getFormById$(id)`.
3. On success: calls `store.hydrateForm(formData)` to populate the store.
4. On not found: calls `store.initEmptyForm(id)` to create a blank form.

### Resolver: `formListResolver` (`core/resolvers/form-list.resolver.ts`)

Called before the `/` route activates.

1. Calls `FormListService.refresh$()` which fetches all form summaries.
2. Updates the `FormListService._list` signal so the component renders immediately.

---

## 5. Core Data Model

**File:** `core/models/form.schema.ts`

### Entity Relationship Diagram

```
FormDefinition
  |-- id: string
  |-- title: string
  |-- workspaceId: string
  |-- settings: FormSettings
  |       |-- showProgressBar: boolean
  |
  |-- pages: Page[]
  |     |-- id: string
  |     |-- title: string
  |     |-- blockIds: string[]          <-- references into blocks map
  |     |-- logic?: PageLogicRouter
  |           |-- rules: PageLogicRule[]
  |           |     |-- id: string
  |           |     |-- conditionGroup: ConditionGroup
  |           |     |     |-- operator: 'and' | 'or'
  |           |     |     |-- conditions: (Condition | ConditionGroup)[]
  |           |     |           |-- triggerBlockId: string
  |           |     |           |-- operator: ConditionOperator
  |           |     |           |-- value: string | number | boolean
  |           |     |-- action: PageLogicAction
  |           |           |-- type: 'go_to_page'
  |           |           |-- destinationPageId: string
  |           |-- fallbackPageId?: string
  |
  |-- blocks: Record<string, FormBlock>
        |-- id: string
        |-- type: BlockType
        |-- parentPageId: string
        |-- content: BlockContent
        |     |-- label: string
        |-- properties: BlockProperties (union)
              |-- BaseProperties        { required }
              |-- InputProperties       { required, placeholder? }
              |-- SelectionProperties   { required, choices[], allowMultipleSelection?, randomize? }
              |-- WelcomeScreenProperties { required, buttonText? }
              |-- FileUploadProperties  { required, maxFileSize? }
```

### BlockType (12 types)

| Type | Category | Properties Type |
|---|---|---|
| `short_text` | input | `InputProperties` |
| `long_text` | input | `InputProperties` |
| `email` | input | `InputProperties` |
| `phone_number` | input | `InputProperties` |
| `number` | input | `InputProperties` |
| `date` | input | `InputProperties` |
| `time` | input | `InputProperties` |
| `file_upload` | input | `FileUploadProperties` |
| `radio_boxes` | selection | `SelectionProperties` |
| `dropdown` | selection | `SelectionProperties` |
| `checkboxes` | selection | `SelectionProperties` |
| `form_notification` | cosmetic | `BaseProperties` |

### ConditionOperator (10 operators)

| Operator | Requires Value | Description |
|---|---|---|
| `is_equal_to` | Yes | Fuzzy equality (`==`) |
| `is_not_equal_to` | Yes | Fuzzy inequality (`!=`) |
| `contains` | Yes | Case-insensitive substring match |
| `does_not_contain` | Yes | Negated substring match |
| `begins_with` | Yes | Case-insensitive prefix match |
| `ends_with` | Yes | Case-insensitive suffix match |
| `is_empty` | No | Value is `''`, `null`, `undefined`, or empty array |
| `is_not_empty` | No | Negation of `is_empty` |
| `greater_than` | Yes | Numeric comparison (`Number(val) >`) |
| `less_than` | Yes | Numeric comparison (`Number(val) <`) |

### Type Guards (`core/models/form.guards.ts`)

| Function | Purpose |
|---|---|
| `isSelectionBlock(block)` | Narrows `FormBlock` to `{ properties: SelectionProperties }` for `radio_boxes`, `checkboxes`, `dropdown` |
| `isInputBlock(block)` | Narrows `FormBlock` to `{ properties: InputProperties }` for text, email, phone, number, date, time, file_upload |
| `isBlockRequired(block)` | Safely reads `block.properties.required` with fallback to `false` |

### Block Type Utilities (`core/models/block-type.utils.ts`)

Uses `ReadonlySet<BlockType>` for O(1) lookups:

| Function | Returns `true` for |
|---|---|
| `isInputType(type)` | `short_text`, `long_text`, `email`, `phone_number`, `number` |
| `isDateTimeType(type)` | `date`, `time` |
| `isSelectionType(type)` | `radio_boxes`, `checkboxes`, `dropdown` |
| `hasPlaceholder(type)` | `short_text`, `long_text`, `email` |
| `hasRequired(type)` | Everything except `form_notification` |
| `hasMultipleSelection(type)` | `checkboxes`, `dropdown` |

### FormSummary (`core/models/form-collection.types.ts`)

Lightweight DTO for list views -- avoids transferring the full blocks map:

```typescript
interface FormSummary {
  readonly id: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly pageCount: number;
  readonly blockCount: number;
}
```

---

## 6. Layered Service Architecture

```
+-------------------+     +-------------------+     +-------------------+
|   FormListComponent|     |    BuilderShell    |     | FormRunnerComponent|
|   (form cards)     |     | Canvas, Timeline,  |     | (execute form)     |
|                   |     | PropertyPanel      |     |                   |
+--------+----------+     +--------+----------+     +--------+----------+
         |                          |                          |
         v                          v                          v
+-------------------+     +-------------------+     +-------------------+
|  FormListService  |     |  FormStoreService  |     |  FormStoreService  |
| (collection/list) |     | (editor state mgmt)|     | (read-only access) |
+--------+----------+     +--------+----------+     +-------------------+
         |                          |
         |     +--------------------+
         |     |
         v     v
+-------------------+
|  FormDataService  |  <-- Single data access layer
| (updated$ Subject)|
+--------+----------+
         |
         v
+-------------------+
|  MockDataService  |  <-- localStorage persistence
| (swappable to HTTP)|
+-------------------+
```

### Data Flow: Form List

```
User navigates to "/"
  --> formListResolver activates
  --> FormListService.refresh$()
  --> FormDataService.getFormSummaries$()
  --> MockDataService.getForms()
  --> map FormDefinition[] to FormSummary[]
  --> FormListService._list signal updated
  --> Route activates, component renders immediately
```

### Data Flow: Form Editor (auto-save)

```
User makes an edit (e.g. changes block label)
  --> FormStoreService._form signal updates
  --> toObservable(_form) emits
  --> debounceTime(500ms)
  --> FormDataService.saveForm$(form)
  --> MockDataService.saveForm(form) to localStorage
  --> FormDataService._updated$.next(formId)
  --> FormListService (subscribed to updated$) auto-refreshes list in background
  --> When user navigates back to "/", list is already current
```

### Data Flow: Form Runner

```
User navigates to "/preview/:id"
  --> formResolver loads form into FormStoreService
  --> FormRunnerComponent reads form signal
  --> Builds reactive form per page (_setupPageForm)
  --> User fills fields, clicks Next
  --> onNext() validates, captures answers, evaluates logic
  --> LogicEvaluatorService.getNextPageId() determines next page
  --> Navigates to next page or submits form
```

---

## 7. Services -- Complete API Reference

### 7.1 MockDataService (`core/services/mock-data.service.ts`)

**Purpose:** localStorage-based mock backend. Will be replaced by `HttpClient` when a real API exists. Only imported by `FormDataService`.

| Method | Signature | Description |
|---|---|---|
| `getForms()` | `(): Observable<FormDefinition[]>` | Returns all forms with 300ms simulated delay |
| `getFormById(id)` | `(id: string): Observable<FormDefinition \| undefined>` | Finds form by ID with 300ms delay |
| `saveForm(form)` | `(form: FormDefinition): Observable<void>` | Upserts form to localStorage with 500ms delay |

**Private methods:**
- `_loadForms()` -- Reads from localStorage key `'evona_forms_v1'`, falls back to mock data
- `_saveForms()` -- Writes `_forms` array to localStorage
- `_getInitialMockData()` -- Returns 4 demo forms: Developer Screening, Customer Feedback, Event Registration (compound AND/OR logic), Loop Detection Demo

---

### 7.2 FormDataService (`core/services/form-data.service.ts`)

**Purpose:** Clean data access abstraction. Wraps `MockDataService` and adds mutation notifications. All components/services go through this layer, never `MockDataService` directly.

| Member | Type | Description |
|---|---|---|
| `updated$` | `Observable<string>` | Emits the form ID whenever `saveForm$()` completes |
| `getFormSummaries$()` | `(): Observable<FormSummary[]>` | Fetches all forms and maps to lightweight summaries |
| `getFormById$(id)` | `(id: string): Observable<FormDefinition \| undefined>` | Fetches a single form by ID |
| `saveForm$(form)` | `(form: FormDefinition): Observable<void>` | Persists form and emits on `_updated$` |

---

### 7.3 FormStoreService (`core/services/form-store.service.ts`)

**Purpose:** Central state management for the form editor. Uses Angular signals for reactive state. All builder components read from this store's signals.

#### Private State Signals

| Signal | Type | Description |
|---|---|---|
| `_form` | `signal<FormDefinition>` | The currently loaded form |
| `_activePageId` | `signal<string \| null>` | ID of the selected page |
| `_activeBlockId` | `signal<string \| null>` | ID of the selected block |
| `_hydrated` | `signal<boolean>` | Gates auto-save until form is fully loaded |
| `_saveStatus` | `signal<'idle' \| 'saving' \| 'saved' \| 'error'>` | Current save state |

#### Public Readonly Accessors

| Signal | Type |
|---|---|
| `form` | `Signal<FormDefinition>` |
| `activePageId` | `Signal<string \| null>` |
| `activeBlockId` | `Signal<string \| null>` |
| `saveStatus` | `Signal<'idle' \| 'saving' \| 'saved' \| 'error'>` |

#### Computed Signals

| Signal | Type | Derivation |
|---|---|---|
| `blocksMap` | `Signal<Record<string, FormBlock>>` | `form().blocks` |
| `pages` | `Signal<Page[]>` | `form().pages` |
| `activePage` | `Signal<Page \| null>` | Find page matching `activePageId` |
| `activePageBlocks` | `Signal<FormBlock[]>` | Map `activePage.blockIds` through `blocksMap` |
| `activeBlock` | `Signal<FormBlock \| null>` | Lookup `activeBlockId` in `blocksMap` |
| `settings` | `Signal<FormSettings>` | `form().settings` |

#### Auto-Save (constructor)

Converts `_form` signal to an observable via `toObservable()`, then:
1. Filters: only emit if `_hydrated()` is true
2. Debounces: 500ms
3. Sets `_saveStatus` to `'saving'`
4. Calls `FormDataService.saveForm$(form)`
5. On success: sets `_saveStatus` to `'saved'`
6. On error: logs and sets `_saveStatus` to `'error'`
7. Cleans up with `takeUntilDestroyed`

#### Selection Actions

| Method | Signature | Description |
|---|---|---|
| `selectPage(pageId)` | `(pageId: string): void` | Sets active page, clears active block |
| `selectBlock(blockId)` | `(blockId: string): void` | Sets active block, also sets its parent page as active |
| `clearBlockSelection()` | `(): void` | Clears `_activeBlockId` only |

#### Form Settings Actions

| Method | Signature | Description |
|---|---|---|
| `updateSettings(changes)` | `(changes: Partial<FormSettings>): void` | Merges partial settings into current |
| `updateTitle(title)` | `(title: string): void` | Updates the form's title |

#### Form Loading Actions

| Method | Signature | Description |
|---|---|---|
| `resetState()` | `(): void` | Clears all signals, sets `_hydrated` to false. Called by resolver before navigation |
| `hydrateForm(formData)` | `(formData: FormDefinition): void` | Loads form data, auto-selects first page, sets `_hydrated` to true |
| `initEmptyForm(id)` | `(id: string): void` | Creates a blank form with the given ID and sets `_hydrated` to true |

#### Page Actions

| Method | Signature | Description |
|---|---|---|
| `addPage()` | `(): void` | Appends a new "New Step" page, selects it |
| `updatePage(pageId, changes)` | `(pageId: string, changes: Partial<Page>): void` | Merges partial page updates |
| `deletePage(pageId)` | `(pageId: string): void` | Removes page + its blocks, auto-selects nearest remaining page |
| `updatePageLogic(pageId, logic)` | `(pageId: string, logic: PageLogicRouter \| undefined): void` | Sets or clears page branching logic |
| `reorderPages(newIndex, previousIndex)` | `(newIndex: number, previousIndex: number): void` | Moves page within the array via splice |

#### Block Actions

| Method | Signature | Description |
|---|---|---|
| `addBlock(pageId, type)` | `(pageId: string, type: BlockType): void` | Creates block via factory, adds to page, selects it |
| `updateBlockContent(blockId, content)` | `(blockId: string, content: Partial<BlockContent>): void` | Updates block label |
| `updateBlockProperties(blockId, properties)` | `(blockId: string, properties: Partial<BlockProperties>): void` | Updates type-specific properties |
| `updateBlock(blockId, changes)` | `(blockId: string, changes: Partial<FormBlock>): void` | Generic block update (prefer specific methods) |
| `deleteBlock(blockId, pageId)` | `(blockId: string, pageId: string): void` | Removes block from blocks map and page's blockIds |
| `moveBlock(prevPageId, targetPageId, prevIndex, newIndex)` | `(...): void` | Moves block within or between pages (drag-drop) |
| `changeBlockType(blockId, newType)` | `(blockId: string, newType: BlockType): void` | Swaps type + properties, preserves `required` |

#### Private Methods

| Method | Description |
|---|---|
| `_createEmptyForm()` | Returns a `FormDefinition` with one empty "Start" page |

---

### 7.4 FormListService (`core/services/form-list.service.ts`)

**Purpose:** Collection service that manages the form list state. Auto-refreshes when `FormDataService.updated$` fires (e.g. after auto-save in the editor).

| Member | Type | Description |
|---|---|---|
| `list` | `Signal<FormSummary[]>` | Current list of form summaries (readonly) |
| `loading` | `Signal<boolean>` | Whether the list is being fetched (readonly) |
| `refresh$()` | `(): Observable<FormSummary[]>` | Fetches summaries from `FormDataService`, updates signals |

**Constructor behavior:** Subscribes to `FormDataService.updated$` with `switchMap(() => _fetchList$())` so the list silently refreshes whenever any form is saved.

---

### 7.5 BlockFactoryService (`core/services/block-factory.service.ts`)

**Purpose:** Factory for creating pristine `FormBlock` instances with correct default properties for each type.

| Method | Signature | Description |
|---|---|---|
| `createBlock(type, parentPageId)` | `(type: BlockType, parentPageId: string): FormBlock` | Creates block with UUID, default label, and default properties |

**Private methods:**
- `_getDefaultLabel(type)` -- Maps each `BlockType` to a human-readable default label (e.g. `'short_text'` -> `'Short Text'`)
- `_getDefaultProperties(type)` -- Returns type-appropriate defaults:
  - **Input types:** `{ required: false, placeholder: '...' }` with sensible placeholders per type
  - **Selection types:** `{ required: false, choices: [Option 1, Option 2], allowMultipleSelection: type === 'checkboxes' }`
  - **Other:** `{ required: false }`

---

### 7.6 LogicValidatorService (`core/services/logic-validator.service.ts`)

**Purpose:** Validates the entire page graph for infinite loops and unreachable pages. Used by the branching overview and page logic editor.

#### Types

```typescript
interface LogicEdge {
  fromPageId: string;
  toPageId: string;
  label: string;               // 'Condition', 'Default', or 'Next'
  type: 'rule' | 'fallback' | 'sequential';
}

interface LogicValidationResult {
  valid: boolean;               // true if no cycles
  cycles: string[][];           // Each cycle is an array of page IDs
  warnings: string[];           // Unreachable page messages
}
```

#### Computed Signals

| Signal | Type | Description |
|---|---|---|
| `edges` | `Signal<LogicEdge[]>` | All edges in the page graph. For each page: rule edges, fallback edge, or sequential (next in array) edge |
| `validation` | `Signal<LogicValidationResult>` | Cycle detection + unreachable page warnings |

#### Edge Generation Logic

For each page in order:
1. If page has logic rules: add a `'rule'` edge for each rule's destination
2. If page has a fallback: add a `'fallback'` edge
3. Else if there's a next page in the array: add a `'sequential'` edge
4. If page has NO logic at all and there's a next page: add a `'sequential'` edge

#### Cycle Detection Algorithm

Uses **iterative DFS with three-color marking**:
- `WHITE (0)` -- Not yet visited
- `GRAY (1)` -- Currently in the DFS path (on the stack)
- `BLACK (2)` -- Fully processed

When a `GRAY` neighbor is encountered, a cycle is found. The algorithm traces back through the `parent` map to reconstruct the cycle path.

#### Unreachable Page Detection

A page is unreachable if:
- It is not the first page (entry point)
- No edge points to it (no incoming edges)

---

### 7.7 LogicEvaluatorService (`core/services/logic-evaluator.service.ts`)

**Purpose:** Evaluates page branching logic at runtime (used by the Form Runner). Determines which page to navigate to after the user completes a page.

| Method | Signature | Description |
|---|---|---|
| `getNextPageId(page, answers, formPages)` | `(page: Page, answers: Record<string, any>, formPages: Page[]): string \| null` | Returns next page ID or `null` (end of form) |

**Evaluation order:**
1. Evaluate explicit rules in order. First matching rule wins.
2. If no rule matched, check for explicit `fallbackPageId`.
3. If no fallback, return the next page sequentially (next in the pages array).
4. If this is the last page, return `null` (triggers form submission).

**Private methods:**
- `_evaluateConditionGroup(group, answers)` -- Recursively evaluates AND/OR condition groups. `'and'` uses `.every()`, `'or'` uses `.some()`.
- `_evaluateCondition(condition, answers)` -- Evaluates a single condition against the user's answer using the 10 operators. Handles `undefined` answers gracefully (defaults to `''`).

---

## 8. Registries

### BlockDefinition Registry (`core/registry/block-definition.registry.ts`)

Provides metadata for all 12 block types used by the Block Picker Modal and Block Properties panel:

```typescript
interface BlockDefinition {
  readonly type: BlockType;
  readonly label: string;        // Human-readable name
  readonly icon: string;         // Material icon name
  readonly category: 'input' | 'selection' | 'cosmetic';
}

const BLOCK_DEFINITIONS: Record<BlockType, BlockDefinition>
```

| Type | Label | Icon | Category |
|---|---|---|---|
| `short_text` | Short Text | `short_text` | input |
| `long_text` | Long Text | `notes` | input |
| `email` | Email | `email` | input |
| `phone_number` | Phone Number | `phone` | input |
| `number` | Number | `pin` | input |
| `date` | Date | `calendar_today` | input |
| `time` | Time | `schedule` | input |
| `file_upload` | File Upload | `cloud_upload` | input |
| `radio_boxes` | Radio Boxes | `radio_button_checked` | selection |
| `dropdown` | Dropdown | `arrow_drop_down_circle` | selection |
| `checkboxes` | Checkboxes | `check_box` | selection |
| `form_notification` | Form Notification | `celebration` | cosmetic |

### Block Icons Registry (`core/registry/block-icons.registry.ts`)

Separate icon mapping used by the Timeline component:

| Function | Signature | Description |
|---|---|---|
| `getBlockIcon(type)` | `(type: BlockType): string` | Returns the Material icon name, falls back to `'widgets'` |

---

## 9. Builder Module -- Component Hierarchy

```
BuilderShell
|
|-- Action Bar
|     |-- Breadcrumb (routerLink to "/")
|     |-- Form title display
|     |-- Preview link (routerLink to "/preview/:id")
|     |-- Branching Overview button --> BranchingOverviewComponent (dialog)
|     |-- Save status indicator (saving/saved/error)
|     |-- Settings button --> FormSettingsModal (dialog)
|
|-- Workspace (3-column flex layout)
      |
      |-- [Left Sidebar: 280px]
      |     Timeline
      |       |-- Page list (CDK drag-drop for reorder)
      |       |     |-- Per page: title, add block button, delete button
      |       |     |-- Nested block list (CDK drag-drop, cross-page enabled)
      |       |           |-- Per block: icon + label (click to select)
      |       |-- Add Page button
      |       |-- BlockPickerModal (dialog, opened on "add block")
      |
      |-- [Center: flex 1, max-width 800px]
      |     Canvas
      |       |-- Page header (title display)
      |       |-- Block cards (one per block on active page)
      |       |     |-- InlineEdit for block label
      |       |     |-- Required indicator (red asterisk)
      |       |     |-- Delete button (hover-visible)
      |       |     |-- Block preview (routed by type):
      |       |           |-- InputBlockPreview (short_text, long_text, email, phone, number)
      |       |           |-- DateTimeBlockPreview (date, time)
      |       |           |-- SelectionBlockPreview (radio, checkbox, dropdown)
      |       |           |-- FileBlockPreview (file_upload)
      |       |           |-- NotificationBlockPreview (form_notification)
      |       |-- Add Block button --> BlockPickerModal (dialog)
      |       |-- Empty state ("Select a page")
      |
      |-- [Right Sidebar: 320px]
            PropertyPanelComponent
              |-- If block selected:
              |     BlockPropertiesComponent
              |       |-- Type selector dropdown
              |       |-- Label input (linkedSignal)
              |       |-- Placeholder input (conditional, for input types)
              |       |-- Required toggle (conditional)
              |       |-- SelectionPropsEditor (conditional, for selection types)
              |             |-- Allow multiple toggle
              |             |-- Choice list (FormArray, CDK drag-drop)
              |             |-- Add/remove choice buttons
              |
              |-- Else if page selected:
              |     PagePropertiesComponent
              |       |-- Page title input (linkedSignal)
              |       |-- Logic section
              |             |-- Rule count badge
              |             |-- "Edit Logic Rules" button --> PageLogicEditorComponent (dialog)
              |
              |-- Else:
                    Empty state ("Select a page or block")
```

---

### 9.1 BuilderShell (`builder/builder-shell/`)

**Purpose:** Root orchestrator for the form editor. Renders the action bar and the three-panel workspace layout.

| Method | Description |
|---|---|
| `openBranchingOverview()` | Opens `BranchingOverviewComponent` in a 560px dialog |
| `openSettings()` | Opens `FormSettingsModal` in a 500px dialog. On close, updates `store.updateSettings()` and `store.updateTitle()` |

**Layout:** Uses plain CSS flexbox (not `mat-sidenav`):
- `.workspace` -- `display: flex; overflow: hidden`
- `.sidebar.left-panel` -- `width: 280px; flex-shrink: 0; overflow-y: auto`
- `.canvas-area` -- `flex: 1; overflow-y: auto; padding: 32px`
- `.sidebar.right-panel` -- `width: 320px; flex-shrink: 0; overflow-y: auto`

---

### 9.2 Timeline (`builder/timeline/`)

**Purpose:** Left sidebar showing the page structure and nested block lists. Supports drag-drop reordering of pages and cross-page block movement.

| Method | Description |
|---|---|
| `selectPage(pageId, event)` | Calls `store.selectPage(pageId)`, stops propagation |
| `selectBlock(blockId, pageId, event)` | Calls `store.selectBlock(blockId)`, stops propagation |
| `onAddPage()` | Calls `store.addPage()` |
| `onDeletePage(pageId, event)` | Opens `ConfirmDialog`, then calls `store.deletePage(pageId)` |
| `onAddBlock(pageId, event)` | Opens `BlockPickerModal`, then calls `store.addBlock(pageId, type)` |
| `dropPage(event)` | Handles CDK drag-drop: calls `store.reorderPages()` |
| `dropBlock(event, targetPageId)` | Handles CDK drag-drop: calls `store.moveBlock()` for same-page or cross-page moves |
| `getBlocksForPage(blockIds)` | Maps block IDs through `blocksMap` signal |
| `getIconForType(type)` | Delegates to `getBlockIcon()` from registry |

**Computed signals:**
- `allPageIds` -- Array of all page IDs, used for `cdkDropListConnectedTo` to enable cross-page block drops

---

### 9.3 Canvas (`builder/canvas/`)

**Purpose:** Center panel that renders the active page's blocks as interactive preview cards. Handles selection, inline editing, deletion, and auto-scrolling.

| Method | Description |
|---|---|
| `selectBlock(blockId)` | Calls `store.selectBlock(blockId)` |
| `deleteBlock(blockId, event)` | Opens `ConfirmDialog`, then calls `store.deleteBlock(blockId, pageId)` |
| `updateBlockLabel(blockId, newLabel)` | Calls `store.updateBlockContent(blockId, { label: newLabel })` |
| `onAddBlock(event)` | Opens `BlockPickerModal`, then calls `store.addBlock(pageId, type)` |

**Template helpers** (delegated to utility functions):
- `isInput` = `isInputType`
- `isDateTime` = `isDateTimeType`
- `isSelection` = `isSelectionType`
- `isRequired` = `isBlockRequired`

**Auto-scroll effect (constructor):**
Uses `viewChildren<ElementRef<HTMLElement>>('blockCard')` to get template refs for all block cards. An `effect()` watches `activeBlockId()` and calls `scrollIntoView({ behavior: 'smooth', block: 'nearest' })` on the matching card element. CSS `scroll-margin-block: 50px` ensures space around the scrolled element.

---

### 9.4 Block Renderers (`builder/canvas/block-renderers/`)

Each renderer is a standalone component that receives a `FormBlock` input and renders a disabled preview.

| Renderer | Handles | Preview |
|---|---|---|
| `InputBlockPreview` | `short_text`, `long_text`, `email`, `phone_number`, `number` | Disabled `<input>` or `<textarea>` with placeholder |
| `DateTimeBlockPreview` | `date`, `time` | Disabled input with calendar/clock icon |
| `SelectionBlockPreview` | `radio_boxes`, `checkboxes`, `dropdown` | Mock radio circles / checkbox squares / dropdown display |
| `FileBlockPreview` | `file_upload` | Disabled file input |
| `NotificationBlockPreview` | `form_notification` | Centered text display |

---

### 9.5 PropertyPanelComponent (`builder/property-panel/`)

**Purpose:** Right sidebar orchestrator. Shows `BlockPropertiesComponent` if a block is selected, `PagePropertiesComponent` if only a page is selected, or an empty state message.

Reads `activeBlock` and `activePage` signals from `FormStoreService`.

---

### 9.6 BlockPropertiesComponent (`builder/property-panel/block-properties/`)

**Purpose:** Edits block settings: type, label, placeholder, required status, and selection choices.

**Inputs:** `block: input.required<FormBlock>()`

**LinkedSignals** (local editable state derived from input):
- `label` -- from `block().content.label`
- `placeholder` -- from `block().properties.placeholder` (input blocks only)
- `required` -- from `isBlockRequired(block())`

| Method | Description |
|---|---|
| `onLabelChange(value)` | Updates linked signal + calls `store.updateBlockContent()` |
| `onPlaceholderChange(value)` | Updates linked signal + calls `store.updateBlockProperties()` |
| `onRequiredChange(value)` | Updates linked signal + calls `store.updateBlockProperties()` |
| `changeType(newType)` | Calls `store.changeBlockType()` |

**Conditional sections:**
- Placeholder input: shown when `hasPlaceholder(block.type)` returns true
- Required toggle: shown when `hasRequired(block.type)` returns true
- Selection editor: shown when `isSelectionType(block.type)` returns true

---

### 9.7 SelectionPropsEditor (`builder/property-panel/block-properties/editors/selection-props-editor/`)

**Purpose:** Edits selection block choices (add, remove, reorder via drag-drop) and the "allow multiple selection" toggle.

**Inputs:** `block: input.required<FormBlock>()`

**State:**
- `choicesForm` -- `FormArray` of choice `FormGroup`s (id, label, value)
- `allowMultipleSelection` -- `linkedSignal` from block properties

| Method | Description |
|---|---|
| `onAllowMultipleChange(value)` | Updates signal + calls `store.updateBlockProperties()` |
| `addChoice()` | Pushes a new empty choice group to the FormArray |
| `removeChoice(index)` | Removes choice at index, syncs to store |
| `reorderChoice(event)` | CDK drag-drop handler: reorders FormArray controls via `moveItemInArray` |

**Syncing:** An `effect()` watches the `block()` input and rebuilds the `FormArray` when the block changes. A `valueChanges` subscription on the `FormArray` pushes updates to `store.updateBlockProperties()`.

---

### 9.8 PagePropertiesComponent (`builder/property-panel/page-properties/`)

**Purpose:** Edits page title and provides access to the branching logic editor.

**Inputs:** `page: input.required<Page>()`

**LinkedSignals:** `title` from `page().title`

**Computed:** `ruleCount` -- `page().logic?.rules?.length ?? 0`

| Method | Description |
|---|---|
| `onTitleChange(value)` | Updates linked signal + calls `store.updatePage(id, { title })` |
| `openLogicEditor()` | Opens `PageLogicEditorComponent` dialog with current page's logic, blocks, pages, and currentPageId. On close, calls `store.updatePageLogic()` |

---

### 9.9 PageLogicEditorComponent (`builder/page-logic-editor/`)

**Purpose:** Full-featured modal for editing page branching rules. Supports multiple rules with compound AND/OR conditions, destination page selection, fallback configuration, and real-time cycle detection.

**Dialog data (injected via `MAT_DIALOG_DATA`):**

```typescript
interface PageLogicEditorData {
  logic: PageLogicRouter | undefined;
  blocks: Record<string, FormBlock>;
  pages: Page[];
  currentPageId: string;
}
```

**Key signals:**
- `rules: signal<MutableRule[]>` -- Editable rules array
- `fallbackPageId: signal<string>` -- Default destination
- `expandedRuleId: signal<string | null>` -- Controls accordion (one panel open at a time)

**Key computed signals:**
- `availableBlocks` -- All blocks on the current page, excluding `form_notification`
- `destinationPages` -- All pages except the current one
- `hasRules` -- Whether any rules exist
- `canSave` -- Validates all conditions have block + operator, all rules have destination
- `loopWarning` -- Detects cycles in the page graph using BFS. Returns `{ hasLoop, path }` if adding these rules would create a cycle

| Method | Description |
|---|---|
| `addRule()` | Adds a new empty rule, expands it |
| `removeRule(index)` | Removes rule at index |
| `updateRuleDestination(index, pageId)` | Sets rule's destination page |
| `toggleGroupOperator(index)` | Toggles between 'and' / 'or' |
| `addCondition(ruleIndex)` | Adds empty condition to rule |
| `removeCondition(ruleIndex, condIndex)` | Removes condition from rule |
| `updateCondition(ruleIndex, condIndex, changes)` | Updates condition fields |
| `onFallbackChange(pageId)` | Sets fallback page ID |
| `getPageTitle(pageId)` | Looks up page title from dialog data |
| `save()` | Converts `MutableRule[]` to `PageLogicRouter`, closes dialog |
| `cancel()` | Closes dialog without saving |

**Private methods:**
- `_createEmptyCondition()` -- Returns `{ triggerBlockId: '', operator: 'is_equal_to', value: '' }`
- `_findCyclePath(fromPageId, toPageId)` -- BFS from `toPageId` to check if it can reach `fromPageId`, indicating a cycle
- `_extractConditions(group)` -- Flattens `ConditionGroup` into flat `Condition[]` (ignores deep nesting)

---

### 9.10 FormSettingsModal (`builder/form-settings-modal/`)

**Purpose:** Dialog for editing form-level settings (title and progress bar).

**LinkedSignals:** `title`, `showProgressBar` -- initialized from dialog data

| Method | Description |
|---|---|
| `save()` | Closes dialog with `{ settings: { showProgressBar }, title }` |
| `cancel()` | Closes dialog with `undefined` |

---

### 9.11 BranchingOverviewComponent (`builder/branching-overview/`)

**Purpose:** Read-only visualization of the entire form flow graph showing all pages, edges, and validation status.

**Computed signals:**
- `pageEdgeMap` -- `Map<string, LogicEdge[]>` grouping edges by source page
- `cyclePageIds` -- `Set<string>` of page IDs that participate in cycles
- `pageTitleMap` -- `Map<string, string>` for quick title lookups

| Method | Description |
|---|---|
| `getPageTitle(pageId)` | Looks up title from `pageTitleMap` |
| `isInCycle(pageId)` | Checks `cyclePageIds` set |
| `hasLogic(page)` | Returns `true` if page has logic rules |
| `getEdgesForPage(pageId)` | Returns edges from `pageEdgeMap` |

**Display:**
- Validation alerts at the top (red for cycles, amber for unreachable pages, green for valid)
- Vertical node list: each page shown with index number, title, and outgoing edges
- Edge colors: blue for rules, amber for fallback, gray for sequential

---

### 9.12 Shared Components

#### InlineEdit (`builder/shared/inline-edit/`)

Click-to-edit text component using signals.

**API:**
- `model.required<string>()` -- Two-way binding to the text value

**Internal state:** `isEditing` signal

| Method | Description |
|---|---|
| `enableEdit()` | Sets `isEditing` to true, focuses input via `afterNextRender` |
| `save()` | Sets `isEditing` to false (model already updated via two-way binding) |
| `cancel()` | Reverts model to original value (from parent signal), sets `isEditing` to false |

**Keyboard:** Enter saves, Escape cancels, Blur saves.

#### ConfirmDialog (`builder/shared/confirm-dialog/`)

Generic yes/no confirmation dialog.

**Data interface:**
```typescript
interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;   // defaults to 'Delete'
  icon?: string;           // defaults to 'warning'
}
```

**Returns:** `true` if confirmed, `undefined` if cancelled.

---

## 10. Form Runner

### FormRunnerComponent (`runner/form-runner.ts`)

**Purpose:** Executes a form as an end user would experience it. Handles page-by-page navigation, validation, branching logic, answer collection, and form submission.

**State signals:**
- `currentPageId: signal<string | null>` -- Current page being displayed
- `history: signal<string[]>` -- Stack of visited page IDs (for Back button)
- `isSubmitting: signal<boolean>` -- Whether form is being submitted
- `isComplete: signal<boolean>` -- Whether form submission is complete
- `answers: signal<Record<string, any>>` -- Global answers map (persists across pages)

**Computed signals:**
- `currentPage` -- Finds current page in `form().pages`
- `currentBlocks` -- Maps current page's `blockIds` through the blocks map
- `progress` -- Percentage based on current page index / total pages

**Reactive form:** `pageForm: FormGroup` -- Rebuilt per page via `_setupPageForm()`

| Method | Description |
|---|---|
| `ngOnInit()` | Initializes to first page, calls `_setupPageForm()` |
| `onNext()` | Validates form, captures answers, evaluates logic via `LogicEvaluatorService`, navigates to next page or submits |
| `onBack()` | Pops from history, navigates to previous page |
| `resetForm()` | Clears all state, re-initializes to first page |

**Private methods:**
- `_setupPageForm(pageId)` -- Creates a `FormGroup` with one control per block. Applies `Validators.required` for required blocks, `Validators.email` for email blocks, and a custom `_requireNonEmptyArray` for required checkboxes. Pre-populates controls from existing answers.
- `_submitForm()` -- Logs answers to console, simulates 1s delay, sets `isComplete` to true
- `_requireNonEmptyArray(control)` -- Static validator that returns `{ required: true }` if the control value is not a non-empty array

### BlockRunnerComponent (`runner/block-runner/`)

**Purpose:** Renders a single form block at runtime with proper form controls. Integrates with the parent `FormGroup` via `FormGroupDirective`.

**Input:** `block: FormBlock` (via `@Input()`)

**Template:** Uses `@switch (block.type)` to render the appropriate control:

| Block Type | Rendered As |
|---|---|
| `short_text` | `<input matInput>` |
| `email` | `<input matInput type="email">` |
| `phone_number` | `<input matInput type="tel">` with phone icon |
| `long_text` | `<textarea matInput>` |
| `number` | `<input matInput type="number">` |
| `radio_boxes` | `<mat-radio-group>` with `<mat-radio-button>` per choice |
| `dropdown` | `<mat-select>` with `<mat-option>` per choice |
| `checkboxes` | `<mat-checkbox>` list with custom toggle logic |
| `date` | `<input matInput [matDatepicker]>` |
| `time` | `<input type="time">` |
| `file_upload` | `<input type="file">` |
| `form_notification` | Empty (cosmetic only) |

**Helper methods:**
- `inputProps` -- Casts block properties to `InputProperties`
- `selectionProps` -- Casts block properties to `SelectionProperties`
- `fileProps` -- Casts block properties to `FileUploadProperties`
- `isCheckboxSelected(value)` -- Checks if a value exists in the checkbox array
- `onCheckboxToggle(value)` -- Adds or removes a value from the checkbox array

---

## 11. Form List

### FormListComponent (`form-list/form-list.ts`)

**Purpose:** Displays all forms in a responsive card grid.

**Dependencies:** Reads `list` and `loading` signals from `FormListService`.

| Method | Description |
|---|---|
| `openForm(id)` | Navigates to `/edit/:id` |
| `createForm()` | Generates a new form ID (`form_` + short UUID), navigates to `/edit/:id?new=true` |
| `getPageCount(form)` | Returns `form.pageCount` |
| `getBlockCount(form)` | Returns `form.blockCount` |

**Template features:**
- Loading spinner while `loading()` is true
- Responsive grid: `grid-template-columns: repeat(auto-fill, minmax(320px, 1fr))`
- Per card: icon, title, page count, block count, chevron arrow
- Empty state: "No forms yet. Create your first one!"
- Singular/plural: "1 page" vs "3 pages"

---

## 12. Branching Logic System

### How it works end-to-end

1. **Author creates rules** in the `PageLogicEditorComponent` dialog:
   - Each rule has: conditions (which block, which operator, which value) + destination page
   - Conditions can be grouped with AND/OR operators
   - A fallback page can be set for "no rules matched"

2. **Rules are stored** in `Page.logic: PageLogicRouter`:
   ```
   logic: {
     rules: [
       { conditionGroup: { operator: 'and', conditions: [...] }, action: { type: 'go_to_page', destinationPageId: '...' } }
     ],
     fallbackPageId: '...'
   }
   ```

3. **Validation happens** via `LogicValidatorService`:
   - Builds a directed graph of all page transitions
   - Runs DFS cycle detection (WHITE/GRAY/BLACK coloring)
   - Checks for unreachable pages
   - Results displayed in `BranchingOverviewComponent` and `PageLogicEditorComponent`

4. **Evaluation happens** at runtime via `LogicEvaluatorService`:
   - After user completes a page, `getNextPageId()` is called
   - Rules are evaluated in order; first match wins
   - Conditions support 10 operators with fuzzy equality and case-insensitive string matching
   - If no rule matches: fallback page, then sequential (next in array), then `null` (end)

### Condition evaluation example

```
Page: "Experience"
  Rule 1:
    Conditions: b_exp IS_EQUAL_TO "Junior (0-1y)" [AND]
    Destination: "Not Qualified"

User answers: { b_exp: "Junior (0-1y)" }
  --> Rule 1 matches
  --> Navigate to "Not Qualified" page
```

### Cycle detection example

```
Pages: A -> B -> C -> A (cycle!)

DFS traversal:
  Visit A (WHITE -> GRAY)
  Visit B (WHITE -> GRAY)
  Visit C (WHITE -> GRAY)
  C has neighbor A which is GRAY -> CYCLE FOUND: [A, B, C, A]
```

---

## 13. Key Patterns

### Signals & LinkedSignals

The app uses Angular signals extensively:
- **`signal()`** for mutable state (e.g., `_form`, `_activePageId`)
- **`.asReadonly()`** for public accessors
- **`computed()`** for derived state (e.g., `activePage`, `activePageBlocks`)
- **`linkedSignal()`** for local editable state derived from inputs (e.g., `label`, `placeholder`, `required` in `BlockPropertiesComponent`). Resets when the source input changes.
- **`effect()`** for side effects (e.g., auto-scroll to selected block, FormArray sync)

### Auto-Save

```
signal(_form) --> toObservable() --> filter(_hydrated) --> debounceTime(500ms)
  --> tap(set 'saving') --> switchMap(saveForm$) --> set 'saved' or 'error'
```

The `_hydrated` gate prevents auto-save during initial load or route transitions.

### Dialog Contract

All dialogs follow a consistent pattern:
- **Save:** closes with a result object (e.g., `{ settings, title }`)
- **Cancel:** closes with `undefined`
- Callers use `.afterClosed().pipe(take(1)).subscribe(result => { if (result) { ... } })`

### CDK Drag-Drop

Used in three places:
1. **Timeline pages** -- Reorder pages within the list
2. **Timeline blocks** -- Move blocks within a page or across pages (`cdkDropListConnectedTo`)
3. **Selection choices** -- Reorder answer choices in the property panel

### BEM Naming Convention

All SCSS uses Block-Element-Modifier naming:
```scss
.block-card { }               // Block
.block-card__actions { }       // Element
.block-card--selected { }      // Modifier
```

### Material Design System

All colors use CSS custom properties from the Material theme:
```scss
var(--mat-sys-surface)
var(--mat-sys-on-surface)
var(--mat-sys-primary)
var(--mat-sys-outline-variant)
var(--mat-sys-error)
```

### Immutable Updates

All signal updates use immutable patterns:
```typescript
// Correct: spread to create new objects/arrays
this._form.update(current => ({
  ...current,
  pages: current.pages.map(p => p.id === pageId ? { ...p, ...changes } : p)
}));

// Never: mutate in place
// current.pages.push(newPage)  <-- WRONG
```

---

## 14. Dependency Injection Map

All services use `inject()` function (no constructor injection). Here is who injects what:

| Consumer | Injects |
|---|---|
| `FormDataService` | `MockDataService` |
| `FormStoreService` | `FormDataService`, `BlockFactoryService`, `DestroyRef` |
| `FormListService` | `FormDataService`, `DestroyRef` |
| `LogicValidatorService` | `FormStoreService` |
| `LogicEvaluatorService` | (none -- pure logic) |
| `formResolver` | `FormDataService`, `FormStoreService` |
| `formListResolver` | `FormListService` |
| `BuilderShell` | `FormStoreService`, `MatDialog` |
| `Timeline` | `FormStoreService`, `MatDialog` |
| `Canvas` | `FormStoreService`, `MatDialog` |
| `PropertyPanelComponent` | `FormStoreService` |
| `BlockPropertiesComponent` | `FormStoreService` |
| `SelectionPropsEditor` | `FormStoreService` |
| `PagePropertiesComponent` | `FormStoreService`, `MatDialog` |
| `FormListComponent` | `FormListService`, `Router` |
| `FormRunnerComponent` | `FormStoreService`, `LogicEvaluatorService`, `FormBuilder` |
| `BranchingOverviewComponent` | `LogicValidatorService`, `FormStoreService` |

---

## 15. Getting Started for New Developers

1. **Clone and install:**
   ```bash
   npm install
   ng serve
   ```

2. **Start exploring at:** `app.routes.ts` -- see the 3 routes

3. **Core data model:** Read `core/models/form.schema.ts` first -- everything revolves around `FormDefinition`

4. **State management:** Read `core/services/form-store.service.ts` -- this is the single source of truth for the editor

5. **Adding a new block type:**
   - Add type to `BlockType` union in `form.schema.ts`
   - Add properties interface if needed
   - Add to `BLOCK_DEFINITIONS` in `block-definition.registry.ts`
   - Add to `BLOCK_ICONS` in `block-icons.registry.ts`
   - Add defaults in `BlockFactoryService._getDefaultProperties()`
   - Add type to relevant sets in `block-type.utils.ts`
   - Create a block renderer in `canvas/block-renderers/`
   - Add a `@case` in `canvas.html`
   - Add a `@case` in `block-runner.html`

6. **Adding a new condition operator:**
   - Add to `ConditionOperator` type in `form.schema.ts`
   - Add evaluation logic in `LogicEvaluatorService._evaluateCondition()`
   - Add to `OPERATOR_OPTIONS` in `page-logic-editor.ts`
