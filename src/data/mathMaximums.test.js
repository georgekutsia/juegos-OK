import test from 'node:test';
import assert from 'node:assert/strict';
import { additionMaximumOptions } from './addSubtractGameData.js';
import { combineTwoLevels, createCombineTwoProblem, getCombineTwoInitialValues, isCombineTwoAnswer } from './combineTwoGameData.js';
import { createSubtractTwoProblem, isSubtractTwoAnswer } from './subtractTwoGameData.js';
import { assignedLevels, createAssignedProblem, isAssignedAnswer } from './assignedGameData.js';

test('every selectable maximum gives solvable, bounded addition and subtraction at every level', () => {
  for (const maximum of additionMaximumOptions) {
    for (const level of combineTwoLevels) {
      for (const subtract of [false, true]) {
        const create = subtract ? createSubtractTwoProblem : createCombineTwoProblem;
        const validate = subtract ? isSubtractTwoAnswer : isCombineTwoAnswer;
        let previous = 100; // Also cover starting a new round with a smaller limit.
        for (let round = 0; round < 300; round++) {
          const problem = create(maximum, previous, level.hasGivenNumber);
          assert.ok(problem.target > 0 && problem.target <= maximum);
          const values = getCombineTwoInitialValues(problem);
          if (problem.fixedIndex === null) {
            values[0] = String(subtract ? maximum : problem.target);
            values[1] = String(subtract ? maximum - problem.target : 0);
          } else {
            values[1 - problem.fixedIndex] = String(subtract
              ? problem.fixedIndex === 0 ? problem.fixedNumber - problem.target : problem.target + problem.fixedNumber
              : problem.target - problem.fixedNumber);
          }
          assert.ok(values.every(value => Number(value) >= 0 && Number(value) <= maximum));
          assert.equal(validate(values, problem.target, maximum), true);
          previous = problem.target;
        }
      }
    }
  }
});

test('free answers cannot bypass the selected limit, including mathematically equivalent subtractions', () => {
  for (const maximum of additionMaximumOptions) {
    assert.equal(isSubtractTwoAnswer([String(maximum + 1), String(maximum)], 1, maximum), false);
    assert.equal(isSubtractTwoAnswer([String(maximum), '0'], maximum, maximum), true);
    assert.equal(isCombineTwoAnswer([String(maximum + 1), '0'], maximum + 1, maximum), false);
    assert.equal(isCombineTwoAnswer([String(maximum), '0'], maximum, maximum), true);
  }
});

test('Assigned keeps operands, results and all three choices within every selectable maximum', () => {
  for (const maximum of additionMaximumOptions) {
    for (const level of assignedLevels) {
      let previous = createAssignedProblem(100);
      for (let round = 0; round < 300; round++) {
        const problem = createAssignedProblem(maximum, previous);
        for (const number of [problem.first, problem.second, problem.result, ...problem.options]) {
          assert.ok(Number.isInteger(number) && number > 0 && number <= maximum, level.id);
        }
        const choices = level.missingNumber ? problem.options : [problem.second];
        const solutions = choices.flatMap(number => ['+', '-'].filter(sign => isAssignedAnswer(problem, sign, number)));
        assert.equal(solutions.length, 1);
        previous = problem;
      }
    }
  }
});
