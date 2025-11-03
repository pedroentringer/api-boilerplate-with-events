import { groupBy } from 'groupby-json';
import applyJsonLogicValidate from '@/utils/jsonLogic';
import { AutomationCondition, AutomationConditionTarget } from '@prisma/client';

export const checkMatchForAllTargets = (
  payload: Partial<Record<keyof typeof AutomationConditionTarget, object>>,
  conditions: AutomationCondition[],
) => {
  const groupedConditions = groupBy(conditions, [{ childName: 'conditions', tag: 'target' }]);

  if (groupedConditions.length === 0) return false;

  for (const group of groupedConditions) {
    const payloadToUse = payload[group.target];

    if (!payloadToUse) {
      return false;
    }

    if (payloadToUse) {
      const hasMatch = applyJsonLogicValidate(payloadToUse, group.conditions);

      if (!hasMatch) {
        return false;
      }
    }
  }

  return true;
};
