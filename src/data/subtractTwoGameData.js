export const subtractTwoDeflationMs = 4000;
export const subtractTwoCrowFlightMs = 900;
export const subtractTwoWeightDropMs = 650;
export const subtractTwoFlightMs = 2600;

export function createSubtractTwoProblem(maximum, previous, hasGivenNumber = false, operationSteps = 1) {
  let baseTarget = 1 + Math.floor(Math.random() * (maximum - 1));
  if (baseTarget === previous) baseTarget = baseTarget === maximum - 1 ? 1 : baseTarget + 1;
  const second = 1 + Math.floor(Math.random() * (maximum - baseTarget));
  const fixedIndex = hasGivenNumber ? (Math.random() < 0.5 ? 0 : 1) : null;
  const { extra, result } = appendBoundedOperations(baseTarget, maximum, normalizeMathOperationSteps(operationSteps) - 1);
  return { target: result, baseTarget, extra, fixedIndex, fixedNumber: fixedIndex === null ? null : fixedIndex === 0 ? baseTarget + second : second };
}

export function isSubtractTwoAnswer(values, target, maximum = Infinity) {
  return Array.isArray(values) && values.length === 2
    && values.every(value => /^[0-9]+$/.test(value) && Number(value) <= maximum)
    && target <= maximum
    && Number(values[0]) - Number(values[1]) === target;
}
import { appendBoundedOperations, normalizeMathOperationSteps } from './mathExpressionData.js';
