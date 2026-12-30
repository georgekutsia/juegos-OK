import { useState } from 'react';
import PropTypes from 'prop-types';
import { farmSpecies } from '../../../data/farmAgitatedGameData';

const emoji = { cow: '🐄', chicken: '🐓', pig: '🐖', horse: '🐎', duck: '🦆', goat: '🐐', rabbit: '🐇', sheep: '🐑' };
const formations = [
  [[4, 7], [37, 2], [68, 14], [12, 53], [45, 48], [69, 55]],
  [[6, 13], [39, 1], [68, 8], [2, 54], [36, 50], [67, 52]],
  [[2, 2], [36, 16], [68, 3], [8, 55], [42, 50], [68, 55]],
];

function FarmAnimal({ animal, motion, formation }) {
  const [failed, setFailed] = useState(false);
  const source = farmSpecies.find(species => species.id === animal.species)?.image;
  const [left, top] = formations[formation][animal.slot ?? 0];
  return <span className={`farm-scene__animal farm-scene__animal--${motion}`} style={{ left: `${left}%`, top: `${top}%` }}>
    {failed || !source ? <span aria-hidden="true">{emoji[animal.species]}</span>
      : <img src={source} alt="" draggable="false" onError={() => setFailed(true)} />}
  </span>;
}

FarmAnimal.propTypes = { animal: PropTypes.shape({ id: PropTypes.number, species: PropTypes.string, slot: PropTypes.number }).isRequired, motion: PropTypes.string.isRequired, formation: PropTypes.number.isRequired };

function FarmScene({ animals, change, phase, maximum, label }) {
  const leavingIds = new Set(change?.removing.map(animal => animal.id) ?? []);
  const arrivingIds = new Set(change?.arrivals.map(animal => animal.id) ?? []);
  return <div className="farm-scene" role="img" aria-label={label} style={{ '--farm-animal-scale': Math.max(1.7, 2.65 - maximum * 0.03) }}>
    <div className="farm-scene__sun" aria-hidden="true" />
    <div className="farm-scene__barn" aria-hidden="true"><span className="farm-scene__barn-door" /></div>
    <div className="farm-scene__fence" aria-hidden="true" />
    <div className="farm-scene__field" aria-hidden="true" />
    <div className="farm-scene__animals" aria-hidden="true">
      {farmSpecies.map((species, index) => {
        const group = animals.filter(animal => animal.species === species.id);
        return group.length > 0 && <div key={species.id} className="farm-scene__group" style={{ gridColumn: index % 4 + 1, gridRow: Math.floor(index / 4) + 1 }}>
          {group.map(animal => <FarmAnimal key={animal.id} animal={animal} formation={index % formations.length} motion={phase === 'entering' || arrivingIds.has(animal.id) ? 'entering' : leavingIds.has(animal.id) ? 'leaving' : 'still'} />)}
        </div>;
      })}
    </div>
  </div>;
}

FarmScene.propTypes = {
  animals: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.number, species: PropTypes.string, slot: PropTypes.number })).isRequired,
  change: PropTypes.shape({ removing: PropTypes.array, arrivals: PropTypes.array }),
  phase: PropTypes.string.isRequired,
  maximum: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

export default FarmScene;
