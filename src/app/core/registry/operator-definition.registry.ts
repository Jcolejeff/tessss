import { ConditionOperator, ConditionValue } from '../models/form.schema';

export interface OperatorDefinition {
  readonly value: ConditionOperator;
  readonly label: string;
  readonly requiresValue: boolean;
  readonly evaluate: (answer: ConditionValue | string[] | undefined, ruleValue: ConditionValue) => boolean;
}

const isEmpty = (val: ConditionValue | string[] | undefined): boolean =>
  val === '' || val === null || val === undefined || (Array.isArray(val) && val.length === 0);

export const OPERATOR_DEFINITIONS: readonly OperatorDefinition[] = [
  {
    value: 'is_equal_to',
    label: 'Is equal to',
    requiresValue: true,
    evaluate: (val, ruleValue) => val == ruleValue,
  },
  {
    value: 'is_not_equal_to',
    label: 'Is not equal to',
    requiresValue: true,
    evaluate: (val, ruleValue) => val != ruleValue,
  },
  {
    value: 'contains',
    label: 'Contains',
    requiresValue: true,
    evaluate: (val, ruleValue) =>
      String(val).toLowerCase().includes(String(ruleValue).toLowerCase()),
  },
  {
    value: 'does_not_contain',
    label: 'Does not contain',
    requiresValue: true,
    evaluate: (val, ruleValue) =>
      !String(val).toLowerCase().includes(String(ruleValue).toLowerCase()),
  },
  {
    value: 'begins_with',
    label: 'Begins with',
    requiresValue: true,
    evaluate: (val, ruleValue) =>
      String(val).toLowerCase().startsWith(String(ruleValue).toLowerCase()),
  },
  {
    value: 'ends_with',
    label: 'Ends with',
    requiresValue: true,
    evaluate: (val, ruleValue) =>
      String(val).toLowerCase().endsWith(String(ruleValue).toLowerCase()),
  },
  {
    value: 'is_empty',
    label: 'Is empty',
    requiresValue: false,
    evaluate: (val) => isEmpty(val),
  },
  {
    value: 'is_not_empty',
    label: 'Is not empty',
    requiresValue: false,
    evaluate: (val) => !isEmpty(val),
  },
  {
    value: 'greater_than',
    label: 'Greater than',
    requiresValue: true,
    evaluate: (val, ruleValue) => Number(val) > Number(ruleValue),
  },
  {
    value: 'less_than',
    label: 'Less than',
    requiresValue: true,
    evaluate: (val, ruleValue) => Number(val) < Number(ruleValue),
  },
];

export const OPERATOR_DEFINITION_MAP: Readonly<Record<ConditionOperator, OperatorDefinition>> =
  Object.fromEntries(
    OPERATOR_DEFINITIONS.map((def) => [def.value, def]),
  ) as Readonly<Record<ConditionOperator, OperatorDefinition>>;
