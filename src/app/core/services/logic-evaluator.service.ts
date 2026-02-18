import { Injectable } from '@angular/core';
import {
  Page,
  ConditionGroup,
  Condition,
  ConditionValue,
} from '../models/form.schema';
import { OPERATOR_DEFINITION_MAP } from '../registry/operator-definition.registry';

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
          if (rule.action.type === 'go_to_page') {
            return rule.action.destinationPageId;
          }
        }
      }
    }

    if (page.logic?.fallbackPageId) {
      return page.logic.fallbackPageId;
    }

    const currentIndex = formPages.findIndex((p) => p.id === page.id);
    if (currentIndex > -1 && currentIndex < formPages.length - 1) {
      return formPages[currentIndex + 1].id;
    }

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
    const definition = OPERATOR_DEFINITION_MAP[condition.operator];
    if (!definition) {
      console.warn(`Unknown operator: ${condition.operator}`);
      return false;
    }
    return definition.evaluate(answers[condition.triggerBlockId], condition.value);
  }
}
