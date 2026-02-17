import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { v4 as uuidv4 } from 'uuid';

import {
  PageLogicRouter,
  PageLogicRule,
  ConditionGroup,
  ConditionOperator,
  FormBlock,
  Page,
} from '../../core/models/form.schema';

// =================================================================
// DIALOG DATA CONTRACT
// =================================================================

export interface PageLogicEditorData {
  /** Current logic (may be undefined for pages with no rules yet) */
  readonly logic: PageLogicRouter | undefined;

  /** All blocks in the form (for trigger selection) */
  readonly blocks: Record<string, FormBlock>;

  /** All pages in the form (for destination selection) */
  readonly pages: readonly Page[];

  /** The page being edited (to exclude from destination list) */
  readonly currentPageId: string;
}

// =================================================================
// OPERATOR METADATA
// =================================================================

export interface OperatorOption {
  readonly value: ConditionOperator;
  readonly label: string;
  readonly requiresValue: boolean;
}

export const OPERATOR_OPTIONS: readonly OperatorOption[] = [
  { value: 'is_equal_to', label: 'Is equal to', requiresValue: true },
  { value: 'is_not_equal_to', label: 'Is not equal to', requiresValue: true },
  { value: 'contains', label: 'Contains', requiresValue: true },
  { value: 'does_not_contain', label: 'Does not contain', requiresValue: true },
  { value: 'begins_with', label: 'Begins with', requiresValue: true },
  { value: 'ends_with', label: 'Ends with', requiresValue: true },
  { value: 'is_empty', label: 'Is empty', requiresValue: false },
  { value: 'is_not_empty', label: 'Is not empty', requiresValue: false },
  { value: 'greater_than', label: 'Greater than', requiresValue: true },
  { value: 'less_than', label: 'Less than', requiresValue: true },
];

// =================================================================
// MUTABLE MODELS (for local editing before save)
// =================================================================

export interface MutableCondition {
  id: string;
  triggerBlockId: string;
  operator: ConditionOperator;
  value: string;
}

export interface MutableRule {
  id: string;
  groupOperator: 'and' | 'or';
  conditions: MutableCondition[];
  destinationPageId: string;
}

@Component({
  selector: 'app-page-logic-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatDividerModule,
    MatButtonToggleModule,
    MatTooltipModule,
    MatExpansionModule,
  ],
  templateUrl: './page-logic-editor.html',
  styleUrl: './page-logic-editor.scss',
})
export class PageLogicEditorComponent {
  private readonly _dialogRef = inject(MatDialogRef<PageLogicEditorComponent>);
  private readonly _data: PageLogicEditorData = inject(MAT_DIALOG_DATA);

  // ============================================
  // CONTEXT (from dialog data)
  // ============================================

  /** All blocks available as triggers */
  protected readonly availableBlocks = computed(() => {
    const blocks = this._data.blocks;
    return Object.values(blocks).filter((b) => b.type !== 'form_notification');
  });

  /** All pages except the current one (valid destinations) */
  protected readonly destinationPages = computed(() =>
    this._data.pages.filter((p) => p.id !== this._data.currentPageId),
  );

  protected readonly operatorOptions = OPERATOR_OPTIONS;

  // ============================================
  // LOCAL MUTABLE STATE (signals)
  // ============================================

  protected readonly rules = signal<MutableRule[]>(this._initRulesFromLogic(this._data.logic));

  protected readonly fallbackPageId = signal<string>(this._data.logic?.fallbackPageId ?? '');

  /** Tracks which rule accordion panel is currently expanded */
  protected readonly expandedRuleId = signal<string | null>(null);

  // ============================================
  // COMPUTED
  // ============================================

  protected readonly hasRules = computed(() => this.rules().length > 0);

  protected readonly canSave = computed(() => {
    const rules = this.rules();
    return rules.every(
      (r) =>
        r.destinationPageId &&
        r.conditions.length > 0 &&
        r.conditions.every((c) => c.triggerBlockId && c.operator),
    );
  });

  /** Detects if the current rules would create a cycle in the page graph */
  protected readonly loopWarning = computed<{ message: string; path: string[] } | null>(() => {
    const rules = this.rules();
    const fallback = this.fallbackPageId();
    const pages = this._data.pages;
    const currentPageId = this._data.currentPageId;
    const pageTitles = new Map(pages.map((p) => [p.id, p.title]));

    // Build a temporary adjacency list with the edited rules applied
    const adj = new Map<string, Set<string>>();
    for (const page of pages) {
      adj.set(page.id, new Set<string>());
    }

    // Add edges from ALL other pages (their existing logic)
    for (const page of pages) {
      if (page.id === currentPageId) continue;
      const pageIdx = pages.indexOf(page);
      const nextPage = pages[pageIdx + 1];

      if (page.logic) {
        for (const rule of page.logic.rules) {
          if (rule.action.type === 'go_to_page') {
            adj.get(page.id)?.add(rule.action.destinationPageId);
          }
        }
        if (page.logic.fallbackPageId) {
          adj.get(page.id)?.add(page.logic.fallbackPageId);
        } else if (nextPage) {
          adj.get(page.id)?.add(nextPage.id);
        }
      } else if (nextPage) {
        adj.get(page.id)?.add(nextPage.id);
      }
    }

    // Add edges from the CURRENT page using the edited rules
    for (const rule of rules) {
      if (rule.destinationPageId) {
        adj.get(currentPageId)?.add(rule.destinationPageId);
      }
    }
    if (fallback) {
      adj.get(currentPageId)?.add(fallback);
    } else {
      const idx = pages.findIndex((p) => p.id === currentPageId);
      const next = pages[idx + 1];
      if (next) {
        adj.get(currentPageId)?.add(next.id);
      }
    }

    // Cycle detection: trace the actual path back to currentPageId
    for (const destId of adj.get(currentPageId) ?? []) {
      const cyclePath = this._findCyclePath(destId, currentPageId, adj);
      if (cyclePath) {
        const pathTitles = [currentPageId, ...cyclePath].map(
          (id) => pageTitles.get(id) ?? 'Unknown',
        );
        return {
          message: 'This creates a loop',
          path: pathTitles,
        };
      }
    }

    return null;
  });

  // ============================================
  // RULE ACTIONS
  // ============================================

  protected addRule(): void {
    const newId = uuidv4();
    this.rules.update((current) => [
      ...current,
      {
        id: newId,
        groupOperator: 'and',
        conditions: [this._createEmptyCondition()],
        destinationPageId: '',
      },
    ]);
    this.expandedRuleId.set(newId);
  }

  protected removeRule(ruleId: string): void {
    this.rules.update((current) => current.filter((r) => r.id !== ruleId));
  }

  protected updateRuleDestination(ruleId: string, destinationPageId: string): void {
    this.rules.update((current) =>
      current.map((r) => (r.id === ruleId ? { ...r, destinationPageId } : r)),
    );
  }

  protected toggleGroupOperator(ruleId: string, operator: 'and' | 'or'): void {
    this.rules.update((current) =>
      current.map((r) => (r.id === ruleId ? { ...r, groupOperator: operator } : r)),
    );
  }

  // ============================================
  // CONDITION ACTIONS
  // ============================================

  protected addCondition(ruleId: string): void {
    this.rules.update((current) =>
      current.map((r) => {
        if (r.id !== ruleId) return r;
        return { ...r, conditions: [...r.conditions, this._createEmptyCondition()] };
      }),
    );
  }

  protected removeCondition(ruleId: string, conditionId: string): void {
    this.rules.update((current) =>
      current.map((r) => {
        if (r.id !== ruleId) return r;
        return { ...r, conditions: r.conditions.filter((c) => c.id !== conditionId) };
      }),
    );
  }

  protected updateCondition(
    ruleId: string,
    conditionId: string,
    changes: Partial<MutableCondition>,
  ): void {
    this.rules.update((current) =>
      current.map((r) => {
        if (r.id !== ruleId) return r;
        return {
          ...r,
          conditions: r.conditions.map((c) => (c.id === conditionId ? { ...c, ...changes } : c)),
        };
      }),
    );
  }

  // ============================================
  // FALLBACK
  // ============================================

  protected onFallbackChange(pageId: string): void {
    this.fallbackPageId.set(pageId);
  }

  protected operatorRequiresValue(operator: ConditionOperator): boolean {
    const option = OPERATOR_OPTIONS.find((o) => o.value === operator);
    return option?.requiresValue ?? true;
  }

  /** Typed event handler for condition value input changes. */
  protected onConditionValueInput(ruleId: string, conditionId: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.updateCondition(ruleId, conditionId, { value });
  }

  // ============================================
  // SAVE / CANCEL
  // ============================================

  protected save(): void {
    const rules = this.rules();
    const fallback = this.fallbackPageId();

    // Convert MutableRule[] → PageLogicRouter
    const logicRules: PageLogicRule[] = rules
      .filter((r) => r.destinationPageId && r.conditions.length > 0)
      .map((r) => ({
        id: r.id,
        conditionGroup: {
          operator: r.groupOperator,
          conditions: r.conditions
            .filter((c) => c.triggerBlockId)
            .map((c) => ({
              triggerBlockId: c.triggerBlockId,
              operator: c.operator,
              value: c.value,
            })),
        },
        action: {
          type: 'go_to_page' as const,
          destinationPageId: r.destinationPageId,
        },
      }));

    const result: PageLogicRouter = {
      rules: logicRules,
      ...(fallback ? { fallbackPageId: fallback } : {}),
    };

    this._dialogRef.close(result);
  }

  protected cancel(): void {
    this._dialogRef.close();
  }

  // ============================================
  // HELPERS
  // ============================================

  protected getBlockLabel(blockId: string): string {
    return this._data.blocks[blockId]?.content.label ?? 'Unknown block';
  }

  protected getPageTitle(pageId: string): string {
    return this._data.pages.find((p) => p.id === pageId)?.title ?? '';
  }

  private _createEmptyCondition(): MutableCondition {
    return {
      id: uuidv4(),
      triggerBlockId: '',
      operator: 'is_equal_to',
      value: '',
    };
  }

  /** Converts existing PageLogicRouter → MutableRule array for editing */
  private _initRulesFromLogic(logic: PageLogicRouter | undefined): MutableRule[] {
    if (!logic?.rules?.length) return [];

    return logic.rules.map((rule) => {
      const destinationPageId =
        rule.action.type === 'go_to_page' ? rule.action.destinationPageId : '';

      const conditions = this._extractConditions(rule.conditionGroup);

      return {
        id: rule.id,
        groupOperator: rule.conditionGroup.operator,
        conditions: conditions.length > 0 ? conditions : [this._createEmptyCondition()],
        destinationPageId,
      };
    });
  }

  /** Extracts flat Condition entries from a ConditionGroup (ignores deep nesting) */
  private _extractConditions(group: ConditionGroup): MutableCondition[] {
    const result: MutableCondition[] = [];
    for (const entry of group.conditions) {
      if ('triggerBlockId' in entry) {
        result.push({
          id: uuidv4(),
          triggerBlockId: entry.triggerBlockId,
          operator: entry.operator,
          value: String(entry.value ?? ''),
        });
      }
    }
    return result;
  }

  /** BFS: finds the path from `start` back to `target`, or null if unreachable */
  private _findCyclePath(
    start: string,
    target: string,
    adj: Map<string, Set<string>>,
  ): string[] | null {
    const visited = new Set<string>();
    const queue: { id: string; path: string[] }[] = [{ id: start, path: [start] }];

    while (queue.length > 0) {
      const { id, path } = queue.shift()!;
      if (id === target) return path;
      if (visited.has(id)) continue;
      visited.add(id);

      for (const neighbor of adj.get(id) ?? []) {
        if (!visited.has(neighbor)) {
          queue.push({ id: neighbor, path: [...path, neighbor] });
        }
      }
    }

    return null;
  }
}
