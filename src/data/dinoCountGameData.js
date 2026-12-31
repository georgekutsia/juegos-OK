import dinoDataBase from './dinoDataBase.js';

export const dinoCountMaximumOptions = [5, 10, 15, 20, 30];
export const dinoCountRounds = 5;
// Tiempo que cada dinosaurio permanece a la vista (en difícil, lo que tarda en cruzar la pantalla).
export const dinoCountSpeedOptions = [1500, 2500, 3500];
export const dinoCountImage = id => `/img/games/dino-count/${id}.webp`;

// Hacia dónde mira cada dibujo recortado; en difícil se voltean para que caminen hacia la izquierda.
const facingRight = new Set([
  'acrocanthosaurus', 'allosaurus', 'ankylosaurus', 'apatosaurus', 'brachiosaurus', 'camarasaurus', 'carcharodontosaurus', 'centrosaurus',
  'compsognathus', 'giganotosaurus', 'iguanodon', 'pachycephalosaurus', 'spinosaurus', 'styracosaurus', 'torosaurus', 'tyrannosaurus',
]);

const toSpecies = dino => ({ id: dino.id, name: dino.nombre, longNeck: dino.cuellilargo, facing: facingRight.has(dino.id) ? 'right' : 'left', image: dinoCountImage(dino.id) });
export const dinoCountLongNecks = dinoDataBase.filter(dino => dino.cuellilargo).map(toSpecies);
export const dinoCountOthers = dinoDataBase.filter(dino => !dino.cuellilargo).map(toSpecies);

// Huecos donde aparecen los dinosaurios en fácil y medio: tres columnas en dos filas (fondo y delante).
export const dinoCountSlots = [
  { x: 20, row: 'back' }, { x: 50, row: 'back' }, { x: 80, row: 'back' },
  { x: 18, row: 'front' }, { x: 50, row: 'front' }, { x: 82, row: 'front' },
];

const randomBetween = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));
const shuffle = items => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = randomBetween(0, index);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
};
const pickSpecies = (pool, count) => {
  const picks = [];
  while (picks.length < count) picks.push(...shuffle(pool));
  return picks.slice(0, count);
};

export function createDinoCountPlan(maximum, level) {
  const limit = dinoCountMaximumOptions.includes(maximum) ? maximum : 5;
  const mode = ['easy', 'medium', 'hard'].includes(level) ? level : 'easy';
  const answer = randomBetween(Math.min(3, limit), limit);
  // En medio y difícil aparecen otros dinosaurios: como mucho dos más o dos menos que los cuellilargos.
  const others = mode === 'easy' ? 0 : randomBetween(Math.max(1, answer - 2), answer + 2);
  const species = shuffle([...pickSpecies(dinoCountLongNecks, answer), ...pickSpecies(dinoCountOthers, others)]);
  let slotOrder = [];
  let previousSlot = -1;
  const dinos = species.map((dino, index) => {
    if (!slotOrder.length) {
      // Evita repetir hueco entre dos tandas seguidas para que no se tapen.
      do slotOrder = shuffle(dinoCountSlots.map((_, slot) => slot)); while (slotOrder.at(-1) === previousSlot);
    }
    previousSlot = slotOrder.pop();
    return { ...dino, key: index, slot: previousSlot, lane: index % 2 === 0 ? 'front' : 'back' };
  });
  return { dinos, answer, others };
}
