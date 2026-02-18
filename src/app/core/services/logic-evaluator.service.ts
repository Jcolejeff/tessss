import { Injectable } from '@angular/core';
import {
  Page,
  PageLogicRouter,
  ConditionGroup,
  Condition,
  ConditionOperator,
  ConditionValue,
} from '../models/form.schema';

@Injectable({
  providedIn: 'root',
})
export class LogicEvaluatorService {
  getNextPageId(
    page: Page,
    answers: Record<string, ConditionValue | string[]>,
    formPages: Page[],
  ): string | null {
    if (page.logic?.rules) {
      for (const rule of page.logic.rules) {
        if (this._evaluateConditionGroup(rule.conditionGroup, answers)) {
          // Rule matched! Return destination.
          if (rule.action.type === 'go_to_page') {
            return rule.action.destinationPageId;
          }
        }
      }
    }

    // 2. Evaluate Fallback (Explicit)
    if (page.logic?.fallbackPageId) {
      return page.logic.fallbackPageId;
    }

    // 3. Fallback (Sequential: Next page in array)
    const currentIndex = formPages.findIndex((p) => p.id === page.id);
    if (currentIndex > -1 && currentIndex < formPages.length - 1) {
      return formPages[currentIndex + 1].id;
    }

    // End of form
    return null;
  }

  private _evaluateConditionGroup(
    group: ConditionGroup,
    answers: Record<string, ConditionValue | string[]>,
  ): boolean {
    const evaluate = (c: Condition | ConditionGroup): boolean =>
      'triggerBlockId' in c
        ? this._evaluateCondition(c, answers)
        : this._evaluateConditionGroup(c, answers);

    return group.operator === 'and'
      ? group.conditions.every(evaluate)
      : group.conditions.some(evaluate);
  }

  private _evaluateCondition(
    condition: Condition,
    answers: Record<string, ConditionValue | string[]>,
  ): boolean {
    const userAnswer = answers[condition.triggerBlockId];
    const ruleValue = condition.value;

    const val = userAnswer ?? '';

    switch (condition.operator) {
      case 'is_equal_to':
        return val == ruleValue;
      case 'is_not_equal_to':
        return val != ruleValue;

      case 'contains':
        return String(val).toLowerCase().includes(String(ruleValue).toLowerCase());
      case 'does_not_contain':
        return !String(val).toLowerCase().includes(String(ruleValue).toLowerCase());
      case 'begins_with':
        return String(val).toLowerCase().startsWith(String(ruleValue).toLowerCase());
      case 'ends_with':
        return String(val).toLowerCase().endsWith(String(ruleValue).toLowerCase());

      case 'is_empty':
        return (
          val === '' ||
          val === null ||
          val === undefined ||
          (Array.isArray(val) && val.length === 0)
        );
      case 'is_not_empty':
        return !(
          val === '' ||
          val === null ||
          val === undefined ||
          (Array.isArray(val) && val.length === 0)
        );

      case 'greater_than':
        return Number(val) > Number(ruleValue);
      case 'less_than':
        return Number(val) < Number(ruleValue);

      default:
        console.warn(`Unknown operator: ${condition.operator}`);
        return false;
    }
  }
}
