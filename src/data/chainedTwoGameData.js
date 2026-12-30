export const chainedTwoTrips = 7;
export const chainedTwoRabbitsPerTrip = 3;
export const chainedTwoMoveMs = 850;
export const chainedTwoBoardMs = 900;
export const chainedTwoExitMs = 1050;
export const chainedTwoFallMs = 1300;
export const chainedTwoTimeOptions = [30, 60, 90, 120];

export const chainedTwoLevels = [
  { id: 'easy', nameKey: 'addSubtractEasy', maximum: 10, timed: false, falling: false },
  { id: 'medium', nameKey: 'addSubtractMedium', maximum: 20, timed: true, falling: false },
  { id: 'hard', nameKey: 'addSubtractHard', maximum: 50, timed: true, falling: true },
];

export const firstHeight = maximum => maximum;
export const firstValue = maximum => Math.max(2, Math.round(maximum / 3));
// The shaft has twice the selected maximum in virtual spaces. The result is
// the distance travelled, while the sign chooses up or down.
export const floorY = (height, maximum) => 275 - (height / (maximum * 2)) * 190;
export const destinationForAnswer = (height, sign, answer, maximum) =>
  Math.max(0, Math.min(maximum * 2, height + (sign === '+' ? answer : -answer)));

const availableProblems = (value, height, maximum) => {
  const choices = [];
  for (const sign of ['+', '-']) {
    const largestSecond = sign === '+' ? maximum - value : value - 1;
    for (let second = 1; second <= largestSecond; second += 1) {
      const result = value + (sign === '+' ? second : -second);
      const targetHeight = height + (sign === '+' ? result : -result);
      if (targetHeight < 0 || targetHeight > maximum * 2) continue;
      choices.push({ first: value, sign, second, result, targetHeight });
    }
  }
  return choices;
};

const hasPath = (value, height, maximum, tripsLeft, memo) => {
  if (tripsLeft === 0) return true;
  const key = `${value}-${height}-${tripsLeft}`;
  if (memo.has(key)) return memo.get(key);
  const possible = availableProblems(value, height, maximum)
    .some(problem => hasPath(problem.result, problem.targetHeight, maximum, tripsLeft - 1, memo));
  memo.set(key, possible);
  return possible;
};

export function createChainedTwoProblem(value, height, maximum, tripsLeft = chainedTwoTrips, operationSteps = 1) {
  const memo = new Map();
  const choices = availableProblems(value, height, maximum)
    .filter(problem => hasPath(problem.result, problem.targetHeight, maximum, tripsLeft - 1, memo));
  // Favour longer, more visible trips without sacrificing a seven-move path.
  const totalWeight = choices.reduce((sum, problem) => sum + problem.result ** 2, 0);
  let draw = Math.random() * totalWeight;
  for (const problem of choices) {
    draw -= problem.result ** 2;
    if (draw < 0) return { ...problem, ...expressionForResult(value, problem.result, maximum, normalizeMathOperationSteps(operationSteps), problem.sign) };
  }
  return null;
}

export const isChainedTwoAnswer = (value, problem) =>
  /^\d+$/.test(value) && Number(value) === problem.result;

export const isReachableFloor = (value, maximum) =>
  /^\d+$/.test(value) && Number(value) >= 0 && Number(value) <= maximum;
import { expressionForResult, normalizeMathOperationSteps } from './mathExpressionData.js';
