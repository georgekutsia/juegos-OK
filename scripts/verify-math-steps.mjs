import assert from 'node:assert/strict';
import { createAdditionProblem, createSubtractionProblem } from '../src/data/addSubtractGameData.js';
import { createCombineTwoProblem, isCombineTwoAnswer } from '../src/data/combineTwoGameData.js';
import { createSubtractTwoProblem, isSubtractTwoAnswer } from '../src/data/subtractTwoGameData.js';
import { createAssignedProblem, isAssignedAnswer } from '../src/data/assignedGameData.js';
import { chainedTwoTrips, createChainedTwoProblem, firstHeight, firstValue } from '../src/data/chainedTwoGameData.js';
import { createMotorcycleProblem } from '../src/data/mathMotorcycleGameData.js';
import { normalizeMathOperationSteps } from '../src/data/mathExpressionData.js';

const calculate = (numbers, signs, maximum) => {
  assert.equal(numbers.length, signs.length + 1);
  let value = numbers[0];
  for (let index = 0; index < signs.length; index += 1) {
    assert.ok(numbers[index + 1] >= 0);
    value += signs[index] === '+' ? numbers[index + 1] : -numbers[index + 1];
    assert.ok(value >= 1 && value <= maximum, `Intermediate ${value} exceeds 1..${maximum}`);
  }
  return value;
};

assert.equal(normalizeMathOperationSteps('2'), 2);
assert.equal(normalizeMathOperationSteps('invalid'), 1);
assert.equal(normalizeMathOperationSteps(4), 1);

for (const maximum of [10, 20, 30, 50, 100]) {
  for (const steps of [1, 2, 3]) {
    for (let run = 0; run < 50; run += 1) {
      const addition = createAdditionProblem(maximum, steps);
      assert.equal(addition.signs.length, steps);
      assert.equal(calculate(addition.numbers, addition.signs, maximum), addition.answer);

      let balloons = 30;
      for (let round = 0; round < 5; round += 1) {
        const subtraction = createSubtractionProblem(maximum, balloons, round, steps);
        assert.equal(subtraction.signs.length, steps);
        assert.ok(subtraction.numbers.every(number => number >= 1 && number <= maximum));
        assert.equal(calculate(subtraction.numbers, subtraction.signs, maximum), subtraction.answer);
        balloons -= subtraction.answer;
      }
      assert.equal(balloons, 0);

      const combine = createCombineTwoProblem(maximum, undefined, true, steps);
      assert.equal(combine.extra.length, steps - 1);
      assert.ok(isCombineTwoAnswer([String(combine.fixedNumber), String(combine.baseTarget - combine.fixedNumber)], combine.baseTarget, maximum));
      assert.equal(calculate([combine.baseTarget, ...combine.extra.map(item => item.number)], combine.extra.map(item => item.sign), maximum), combine.target);

      const subtract = createSubtractTwoProblem(maximum, undefined, true, steps);
      assert.equal(subtract.extra.length, steps - 1);
      const pair = subtract.fixedIndex === 0 ? [subtract.fixedNumber, subtract.fixedNumber - subtract.baseTarget]
        : [subtract.baseTarget + subtract.fixedNumber, subtract.fixedNumber];
      assert.ok(isSubtractTwoAnswer(pair.map(String), subtract.baseTarget, maximum));
      assert.equal(calculate([subtract.baseTarget, ...subtract.extra.map(item => item.number)], subtract.extra.map(item => item.sign), maximum), subtract.target);

      const assigned = createAssignedProblem(maximum, undefined, steps);
      assert.equal(assigned.extra.length, steps - 1);
      assert.ok(isAssignedAnswer(assigned, assigned.sign, assigned.second));
      assert.equal(calculate([assigned.first, assigned.second, ...assigned.extra.map(item => item.number)], [assigned.sign, ...assigned.extra.map(item => item.sign)], maximum), assigned.result);

      const motorcycle = createMotorcycleProblem(maximum, 'medium', steps);
      assert.equal(motorcycle.signs.length, steps);
      assert.equal(calculate(motorcycle.numbers, motorcycle.signs, maximum), motorcycle.answer);
      assert.ok(Math.abs(motorcycle.left - motorcycle.right) <= 3);
      assert.equal(motorcycle[motorcycle.correctSide], motorcycle.answer);
    }

    for (let run = 0; run < 12; run += 1) {
      let value = firstValue(maximum);
      let height = firstHeight(maximum);
      for (let trip = 0; trip < chainedTwoTrips; trip += 1) {
        const problem = createChainedTwoProblem(value, height, maximum, chainedTwoTrips - trip, steps);
        assert.ok(problem);
        assert.equal(problem.signs.length, steps);
        assert.equal(calculate(problem.numbers, problem.signs, maximum), problem.result);
        assert.ok(problem.targetHeight >= 0 && problem.targetHeight <= maximum * 2);
        value = problem.result;
        height = problem.targetHeight;
      }
    }
  }
}
console.log('Verified one, two, and three step arithmetic in all operation games.');
