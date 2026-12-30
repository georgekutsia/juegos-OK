export const balloonCountMaximumOptions = [5, 10, 15, 20, 30];
export const balloonCountPaletteOptions = [2, 3];
export const balloonCountColors = ['red', 'blue', 'yellow'];
export const balloonCountRounds = 5;
export const balloonCountMaxVisible = 4;
export const balloonCountLaunchEveryMs = 650;
export const balloonCountSpeedOptions = [
  { id: 'slow', durationMs: 7000 },
  { id: 'normal', durationMs: 5200 },
  { id: 'fast', durationMs: 3600 },
];

const randomBetween = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));

export function createBalloonCountPlan(maximum, level, paletteCount = 2) {
  const colors = level === 'easy' ? ['red'] : balloonCountColors.slice(0, level === 'hard' ? 3 : paletteCount);
  const minimum = Math.min(maximum, Math.max(colors.length, Math.ceil(maximum * 0.55)));
  const total = randomBetween(minimum, maximum);
  const sequence = [...colors];
  while (sequence.length < total) sequence.push(colors[randomBetween(0, colors.length - 1)]);
  for (let index = sequence.length - 1; index > 0; index--) {
    const other = randomBetween(0, index);
    [sequence[index], sequence[other]] = [sequence[other], sequence[index]];
  }
  const counts = Object.fromEntries(colors.map(color => [color, sequence.filter(item => item === color).length]));
  return {
    balloons: sequence.map((color, index) => ({ id: index + 1, color })),
    colors,
    counts,
    target: level === 'medium' ? colors[randomBetween(0, colors.length - 1)] : 'red',
  };
}
