export const mathOperationStepsOptions = [1, 2, 3];
export const mathGamesWithOperations = ['addition', 'subtraction', 'combineTwo', 'subtractTwo', 'assigned', 'chainedTwo', 'mathMotorcycle'];

export const normalizeMathOperationSteps = value => {
  const parsed = Number(value);
  return mathOperationStepsOptions.includes(parsed) ? parsed : 1;
};

export const mathOperationStepsSearch = steps => normalizeMathOperationSteps(steps) === 1 ? '' : `?pasos=${steps}`;

export const formatMathExpression = (numbers, signs) => numbers.reduce((text, number, index) =>
  index === 0 ? String(number) : `${text} ${signs[index - 1] === '-' ? '−' : '+'} ${number}`, '');

const randomInteger = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));

export function splitPositiveTotal(total, parts) {
  if (total < parts || parts < 1) throw new RangeError('Each part needs a positive value');
  if (parts === 1) return [total];
  const positions = Array.from({ length: total - 1 }, (_, index) => index + 1);
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const swap = randomInteger(0, index);
    [positions[index], positions[swap]] = [positions[swap], positions[index]];
  }
  const sorted = [0, ...positions.slice(0, parts - 1).sort((a, b) => a - b), total];
  return sorted.slice(1).map((value, index) => value - sorted[index]);
}

export function appendBoundedOperations(start, maximum, count) {
  const extra = [];
  let value = start;
  for (let index = 0; index < count; index += 1) {
    const signs = [];
    if (value < maximum) signs.push('+');
    if (value > 1) signs.push('-');
    const sign = signs[randomInteger(0, signs.length - 1)];
    const number = randomInteger(1, sign === '+' ? maximum - value : value - 1);
    value += sign === '+' ? number : -number;
    extra.push({ sign, number });
  }
  return { extra, result: value };
}

export function createBoundedExpression(maximum, steps, first = randomInteger(1, maximum)) {
  const numbers = [first];
  const signs = [];
  const { extra, result } = appendBoundedOperations(first, maximum, normalizeMathOperationSteps(steps));
  for (const step of extra) {
    signs.push(step.sign);
    numbers.push(step.number);
  }
  return { numbers, signs, answer: result };
}

export function expressionForResult(first, result, maximum, steps, preferredSign) {
  const count = normalizeMathOperationSteps(steps);
  if (count === 1) return { numbers: [first, Math.abs(result - first)], signs: [preferredSign] };
  const search = (value, remaining, signs, numbers) => {
    if (remaining === 0) return value === result ? { numbers, signs } : null;
    const choices = [];
    for (const sign of signs.length === 0 ? [preferredSign] : ['+', '-']) {
      const limit = sign === '+' ? maximum - value : value - 1;
      for (let number = 1; number <= limit; number += 1) {
        const next = value + (sign === '+' ? number : -number);
        if (remaining === 1 && next !== result) continue;
        choices.push({ sign, number, next });
      }
    }
    for (let index = choices.length - 1; index > 0; index -= 1) {
      const swap = randomInteger(0, index);
      [choices[index], choices[swap]] = [choices[swap], choices[index]];
    }
    for (const choice of choices) {
      const found = search(choice.next, remaining - 1, [...signs, choice.sign], [...numbers, choice.number]);
      if (found) return found;
    }
    return null;
  };
  return search(first, count, [], [first]) ?? {
    numbers: [first, Math.abs(result - first), ...Array(count - 1).fill(0)],
    signs: [preferredSign, ...Array(count - 1).fill('+')],
  };
}
