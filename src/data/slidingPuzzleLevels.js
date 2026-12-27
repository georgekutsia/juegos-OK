const artNames = [
  'sun', 'flower', 'butterfly', 'tree', 'house',
  'rocket', 'boat', 'fish', 'cat', 'dog',
  'star', 'heart', 'balloon', 'apple', 'strawberry',
  'turtle', 'car', 'train', 'cupcake', 'snowman',
];

const generatedVariants = (pieceCount, imageTiles, shuffleMoves) => artNames.map((name) => ({
  image: `/img/games/sliding-puzzle/levels/${name}-${pieceCount}.svg`,
  imageTiles,
  shuffleMoves,
}));

export const slidingPuzzleLevels = {
  3: {
    variants: [
      { image: '/img/games/sliding-puzzle/levels/crayon-3.png', imageTiles: [1, 4, 7], shuffleMoves: 40 },
      { image: '/img/games/sliding-puzzle/levels/chair-3.png', imageTiles: [0, 3, 4], shuffleMoves: 40 },
      { image: '/img/games/sliding-puzzle/levels/train-3.png', imageTiles: [3, 4, 5], artwork: { scale: 0.9, x: 0.05, y: 0.32 }, shuffleMoves: 40 },
      { image: '/img/games/sliding-puzzle/levels/caterpillar-3.png', imageTiles: [0, 1, 4], shuffleMoves: 40 },
      { image: '/img/games/sliding-puzzle/levels/bus-3.png', imageTiles: [3, 4, 5], artwork: { scale: 1, x: 0, y: -1 / 3 }, shuffleMoves: 40 },
      { image: '/img/games/sliding-puzzle/levels/rocket-3.png', imageTiles: [1, 4, 7], artwork: { scale: 0.78, x: 0.11, y: 0.11 }, shuffleMoves: 40 },
      ...generatedVariants(3, [1, 4, 7], 40),
    ],
  },
  4: {
    variants: [
      { image: '/img/games/sliding-puzzle/levels/apple-tree-4.png', imageTiles: [0, 1, 3, 4], shuffleMoves: 65 },
      ...generatedVariants(4, [0, 1, 3, 4], 65),
    ],
  },
  5: {
    variants: [
      { image: '/img/games/sliding-puzzle/levels/butterfly-flower-5.png', imageTiles: [1, 3, 4, 5, 7], artwork: { scale: 0.68, x: 0.16, y: 0.21 }, shuffleMoves: 90 },
      ...generatedVariants(5, [1, 3, 4, 5, 7], 90),
    ],
  },
};

const remainingByLevel = new Map();
const previousByLevel = new Map();

export const getPuzzleForLevel = (level) => {
  const variants = slidingPuzzleLevels[level].variants;
  let remaining = remainingByLevel.get(level);
  if (!remaining?.length) {
    remaining = variants.map((_, index) => index);
    const previous = previousByLevel.get(level);
    if (previous !== undefined && remaining.length > 1) {
      remaining = remaining.filter((index) => index !== previous);
      remaining.push(previous);
    }
    remainingByLevel.set(level, remaining);
  }
  const previous = previousByLevel.get(level);
  const eligible = remaining.length > 1 && remaining.at(-1) === previous ? remaining.length - 1 : remaining.length;
  const picked = Math.floor(Math.random() * eligible);
  const [index] = remaining.splice(picked, 1);
  previousByLevel.set(level, index);
  return variants[index];
};
