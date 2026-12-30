import animalsDataEsp from './animalsDataEsp.js';

export const farmMaximumOptions = [5, 10, 15, 20, 30];
export const farmTimeOptions = [60, 90, 120];
export const farmRounds = 5;
export const farmTransitionMs = 1100;
export const farmGroupCapacity = 6;

const speciesNames = [
  ['cow', 'Vaca'], ['chicken', 'Pollo'], ['pig', 'Cerdo'], ['horse', 'Caballo'],
  ['duck', 'Pato'], ['goat', 'Cabra'], ['rabbit', 'Conejo'], ['sheep', 'Oveja'],
];

export const farmSpecies = speciesNames.map(([id, name]) => ({
  id,
  image: animalsDataEsp.find(animal => animal.nombre === name)?.imagenReal,
}));

const pick = items => items[Math.floor(Math.random() * items.length)];
const randomBetween = (minimum, maximum) => minimum + Math.floor(Math.random() * (maximum - minimum + 1));
const freshAnimals = (species, count, nextId, occupied = []) => {
  const taken = new Set(occupied.map(animal => animal.slot));
  const slots = [0, 4, 2, 3, 1, 5].filter(slot => !taken.has(slot));
  return slots.slice(0, count).map((slot, index) => ({ id: nextId + index, species, slot }));
};

export function createInitialFarm(maximum) {
  const groupCount = maximum === 30 ? 5 : maximum >= 15 ? 3 : 2;
  const species = [...farmSpecies].sort(() => Math.random() - 0.5).slice(0, groupCount);
  const total = Math.min(maximum, Math.max(groupCount + 1, Math.floor(maximum * 0.5)));
  const counts = species.map((_, index) => Math.floor(total / groupCount) + (index < total % groupCount ? 1 : 0));
  return species.flatMap((animal, index) => freshAnimals(animal.id, counts[index], 1 + counts.slice(0, index).reduce((sum, count) => sum + count, 0)));
}

export function createFarmChange(level, animals, maximum) {
  const groups = farmSpecies.map(species => ({ species: species.id, animals: animals.filter(animal => animal.species === species.id) }));
  const present = groups.filter(group => group.animals.length);
  const free = maximum - animals.length;
  let removing = [];
  let arrivingSpecies;
  let arrivingCount = 0;

  if (level === 'easy') {
    const absent = groups.filter(group => !group.animals.length);
    const canRemove = present;
    const add = free >= 2 && absent.length && (!canRemove.length || Math.random() < 0.55);
    if (add) {
      arrivingSpecies = pick(absent).species;
      arrivingCount = randomBetween(2, Math.min(4, free, farmGroupCapacity));
    } else {
      removing = [...pick(canRemove).animals];
    }
  } else if (level === 'medium') {
    const partial = present.filter(group => group.animals.length >= 2);
    const room = present.filter(group => group.animals.length < farmGroupCapacity);
    const add = free >= 1 && (!present.length || room.length && (!partial.length || Math.random() < 0.5));
    if (add) {
      const group = pick(room.length ? room : groups);
      arrivingSpecies = group.species;
      arrivingCount = randomBetween(1, Math.min(3, free, farmGroupCapacity - group.animals.length));
    } else {
      const group = pick(partial.length ? partial : present);
      removing = [...group.animals].sort(() => Math.random() - 0.5).slice(0, randomBetween(1, Math.max(1, group.animals.length - 1)));
    }
  } else {
    const partial = present.filter(group => group.animals.length >= 2);
    const group = pick(partial.length ? partial : present);
    removing = [...group.animals].sort(() => Math.random() - 0.5).slice(0, randomBetween(1, Math.max(1, group.animals.length - 1)));
    const destinations = (partial.length === 1 ? present : groups).filter(item => item.species !== group.species && item.animals.length < farmGroupCapacity);
    const destination = pick(destinations);
    arrivingSpecies = destination.species;
    arrivingCount = randomBetween(1, Math.min(3, free + removing.length, farmGroupCapacity - destination.animals.length));
  }

  const nextId = Math.max(0, ...animals.map(animal => animal.id)) + 1;
  const arrivals = freshAnimals(arrivingSpecies, arrivingCount, nextId, animals.filter(animal => animal.species === arrivingSpecies));
  return { removing, arrivals, after: animals.filter(animal => !removing.some(item => item.id === animal.id)).concat(arrivals) };
}
