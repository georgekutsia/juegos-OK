export const motorcycleMaximumOptions = [10, 20, 30, 50, 100];
export const motorcycleTimeOptions = [5, 7, 10, 15];
export const motorcycleForksToWin = 5;
export const motorcycleApproachMs = 2000;
export const motorcycleRideMs = 2000;
export const motorcycleCrashMs = 1500;

const randomBetween = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));

export function createMotorcycleProblem(maximum, level, operationSteps = 1) {
  const { numbers, signs, answer } = createBoundedExpression(maximum, operationSteps);

  const gap = level === 'easy' ? randomBetween(Math.max(7, Math.ceil(maximum * 0.45)), Math.max(12, maximum)) : randomBetween(1, 3);
  const wrong = answer >= gap && Math.random() < 0.5 ? answer - gap : answer + gap;
  const correctSide = Math.random() < 0.5 ? 'left' : 'right';
  return {
    first: numbers[0], second: numbers[1], sign: signs[0] === '-' ? '−' : '+', numbers, signs, answer, wrong,
    correctSide, wrongSide: correctSide === 'left' ? 'right' : 'left',
    left: correctSide === 'left' ? answer : wrong,
    right: correctSide === 'right' ? answer : wrong,
  };
}
import { createBoundedExpression } from './mathExpressionData.js';
