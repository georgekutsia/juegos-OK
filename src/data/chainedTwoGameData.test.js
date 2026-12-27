import assert from 'node:assert/strict';
import { test } from 'node:test';
import { additionMaximumOptions } from './addSubtractGameData.js';
import {
  chainedTwoLevels, chainedTwoTimeOptions, chainedTwoTrips, createChainedTwoProblem,
  destinationForAnswer, firstHeight, firstValue, floorY, isChainedTwoAnswer, isReachableFloor,
} from './chainedTwoGameData.js';
import { getMathGamePath, resolveGameRoute } from './gameRoutes.js';

test('seven linked operations remain on screen for every maximum', () => {
  assert.equal(chainedTwoTrips, 7);
  for (const maximum of additionMaximumOptions) {
    for (let round = 0; round < 20; round += 1) {
    let height = firstHeight(maximum);
    let value = firstValue(maximum);
    for (let trip = 0; trip < chainedTwoTrips; trip += 1) {
      const problem = createChainedTwoProblem(value, height, maximum, chainedTwoTrips - trip);
      assert.ok(problem, `no move from ${value} at height ${height}/${maximum * 2}`);
      assert.equal(problem.first, value);
      assert.ok(problem.second > 0);
      assert.ok(problem.result > 0 && problem.result <= maximum);
      assert.equal(problem.result, value + (problem.sign === '+' ? problem.second : -problem.second));
      assert.ok(isChainedTwoAnswer(String(problem.result), problem));
      assert.equal(isChainedTwoAnswer(String(problem.result + 1), problem), false);
      assert.equal(problem.targetHeight, destinationForAnswer(height, problem.sign, problem.result, maximum));
      assert.equal(Math.abs(problem.targetHeight - height), problem.result);
      assert.ok(floorY(problem.targetHeight, maximum) >= 85 && floorY(problem.targetHeight, maximum) <= 275);
      height = problem.targetHeight;
      value = problem.result;
    }
    }
  }
});

test('hard-mode wrong floors must fit the selected number range', () => {
  for (const value of ['0', '7', '50']) assert.ok(isReachableFloor(value, 50));
  for (const value of ['', '-1', '51', '1.5', 'rabbit']) assert.equal(isReachableFloor(value, 50), false);
  for (const maximum of additionMaximumOptions) {
    for (let value = 0; value <= maximum; value += 1) {
      assert.ok(createChainedTwoProblem(value, firstHeight(maximum), maximum, chainedTwoTrips));
    }
  }
});

test('the result, rather than the second operand, sets the distance and direction', () => {
  const maximum = 10;
  const afterAddition = destinationForAnswer(10, '+', 8, maximum);
  const afterSubtraction = destinationForAnswer(afterAddition, '-', 10, maximum);
  assert.equal(afterAddition, 18);
  assert.equal(afterSubtraction, 8);
  assert.equal(Math.abs(afterAddition - 10), 8);
  assert.equal(Math.abs(afterSubtraction - afterAddition), 10);
  assert.ok(floorY(afterAddition, maximum) < floorY(10, maximum));
  assert.ok(floorY(afterSubtraction, maximum) > floorY(afterAddition, maximum));
});

test('three levels have distinct direct URLs and the requested timers', () => {
  assert.deepEqual(chainedTwoTimeOptions, [30, 60, 90, 120]);
  for (const level of chainedTwoLevels) {
    const route = resolveGameRoute(getMathGamePath('chainedTwo', level.id));
    assert.equal(route.game, 'chainedTwo');
    assert.equal(route.level, level.id);
    assert.equal(level.timed, level.id !== 'easy');
    assert.equal(level.falling, level.id === 'hard');
  }
  assert.equal(resolveGameRoute('/puzzles/sumas-y-restas/encadena-dos').game, 'chainedTwo');
  assert.equal(resolveGameRoute('/puzzles/sumas-y-restas/asigna-dos').game, 'assigned');
  assert.equal(resolveGameRoute('/puzzles/sumas-y-restas/asignado').game, 'assigned');
});
