export const footballCountMaximumOptions = [5, 10, 15, 20];
export const footballCountRounds = 5;
export const footballCountFallOptions = [1000, 2000, 3000];
export const footballCountLaunchMs = 570;
export const footballCountStealMs = 2800;

const randomBetween = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));

export function createFootballCountPlan(maximum, level) {
  const limit = footballCountMaximumOptions.includes(maximum) ? maximum : 5;
  const mode = ['easy', 'medium', 'hard'].includes(level) ? level : 'easy';
  const total = randomBetween(3, limit);
  const missed = mode === 'medium' ? randomBetween(1, Math.min(6, total - 1, Math.ceil(total * 0.4))) : 0;
  const stolen = mode === 'hard' ? randomBetween(1, Math.min(3, total - 1)) : 0;
  const destinations = Array.from({ length: total }, (_, index) => index < missed ? 'outside' : 'inside');
  for (let index = destinations.length - 1; index > 0; index -= 1) {
    const swap = randomBetween(0, index);
    [destinations[index], destinations[swap]] = [destinations[swap], destinations[index]];
  }
  let insideSlot = 0;
  let outsideSlot = 0;
  const balls = destinations.map((destination, index) => ({
    id: index,
    destination,
    slot: destination === 'inside' ? insideSlot++ : outsideSlot++,
  }));
  return { balls, total, missed, stolen, answer: total - missed - stolen };
}
