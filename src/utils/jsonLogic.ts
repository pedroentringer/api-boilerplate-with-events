import { AutomationCondition } from '@prisma/client';
import dotty from 'dotty';
import jsonLogic from 'json-logic-js';

const includes = (receivedValue: string = '', valueToCompare: string = '') =>
  receivedValue.toString().includes(valueToCompare);

const notIncludes = (receivedValue: string = '', valueToCompare: string = '') =>
  !includes(receivedValue, valueToCompare);

jsonLogic.add_operation('includes', includes);
jsonLogic.add_operation('not_includes', notIncludes);

const formatConditionValue = (condition: AutomationCondition) => {
  const valueNeedsBeANumber = ['<', '>'].includes(condition.condition);
  return valueNeedsBeANumber ? Number.parseFloat(condition.value) : condition.value;
};

const formatConditionToJsonLogic = (condition: AutomationCondition) => {
  const jsonLogicCondition: Record<string, (object | number | string)[]> = {};

  jsonLogicCondition[condition.condition] = [
    {
      var: condition.field,
    },
    formatConditionValue(condition),
  ];

  return jsonLogicCondition;
};

const createJsonLogicRules = (payload: object, conditions: AutomationCondition[]) => {
  const jsonLogicConditions = [];

  const arrayConditions = conditions.filter((condition) => condition.field.includes('*'));

  const normalConditions = conditions.filter((condition) => !condition.field.includes('*'));

  for (const condition of normalConditions) {
    jsonLogicConditions.push(formatConditionToJsonLogic(condition));
  }

  for (const condition of arrayConditions) {
    const orCondition = [];

    for (const value of dotty.search(payload, condition.field)) {
      orCondition.push({
        [condition.condition]: [value, formatConditionValue(condition)],
      });
    }

    if (orCondition.length > 0) {
      jsonLogicConditions.push({
        or: orCondition,
      });
    }
  }

  return {
    and: jsonLogicConditions,
  };
};

const applyJsonLogicValidate = (payload: object, conditions: AutomationCondition[]) => {
  if (conditions.length === 0) return false;

  const rules = createJsonLogicRules(payload, conditions);

  return jsonLogic.apply(rules, payload);
};

export default applyJsonLogicValidate;
