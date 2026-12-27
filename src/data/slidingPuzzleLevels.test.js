import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { getPuzzleForLevel, slidingPuzzleLevels } from './slidingPuzzleLevels.js';

for (const [level, { variants }] of Object.entries(slidingPuzzleLevels)) {
  test(`${level} pieces have at least 20 playable images and cycle through all of them`, () => {
    assert.ok(variants.length >= 20);
    assert.equal(new Set(variants.map(({ image }) => image)).size, variants.length);

    for (const { image, imageTiles } of variants) {
      const path = new URL(`../../public${image}`, import.meta.url);
      assert.ok(existsSync(path), `${image} is missing`);
      assert.equal(imageTiles.length, Number(level));
      assert.equal(new Set(imageTiles).size, imageTiles.length);
      assert.ok(imageTiles.every((tile) => tile >= 0 && tile < 8));
      if (image.endsWith('.svg')) {
        const svg = readFileSync(path, 'utf8');
        assert.match(svg, /viewBox="0 0 300 300"/);
        assert.doesNotMatch(svg, /(?:href|src)="https?:/);
      }
    }

    let previous;
    for (let cycle = 0; cycle < 2; cycle += 1) {
      const images = [];
      for (let draw = 0; draw < variants.length; draw += 1) {
        const image = getPuzzleForLevel(Number(level)).image;
        assert.notEqual(image, previous);
        images.push(image);
        previous = image;
      }
      assert.equal(new Set(images).size, variants.length);
    }
  });
}
