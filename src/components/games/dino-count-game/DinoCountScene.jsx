import PropTypes from 'prop-types';
import { dinoCountSlots } from '../../../data/dinoCountGameData';

const trees = [
  { x: 6, size: 1, kind: 'conifer' }, { x: 17, size: .78, kind: 'palm' }, { x: 33, size: .9, kind: 'conifer' },
  { x: 58, size: .72, kind: 'conifer' }, { x: 71, size: 1.05, kind: 'palm' }, { x: 91, size: .86, kind: 'conifer' },
];

function Tree({ kind }) {
  return kind === 'palm' ? <svg viewBox="0 0 60 100" aria-hidden="true">
    <path d="M28 98 C27 70 29 48 33 28 L37 29 C34 50 33 72 34 98 Z" fill="#7b5a3a" />
    <path d="M35 28 C22 14 10 18 2 30 C14 22 24 24 35 30 Z M35 28 C46 12 56 14 60 26 C50 20 42 22 35 30 Z M35 28 C30 10 20 4 10 6 C22 10 28 18 34 30 Z M35 28 C42 8 52 4 58 8 C48 10 42 18 36 30 Z M35 28 C26 30 16 40 14 52 C22 40 28 34 36 31 Z M35 28 C46 30 54 40 55 50 C48 40 42 34 35 31 Z" fill="#3f8a4a" />
  </svg> : <svg viewBox="0 0 60 100" aria-hidden="true">
    <rect x="26" y="70" width="8" height="30" fill="#6e4d31" />
    <path d="M30 4 L50 40 H40 L56 66 H40 L58 82 H2 L20 66 H4 L20 40 H10 Z" fill="#2f7a4c" />
  </svg>;
}

Tree.propTypes = { kind: PropTypes.oneOf(['conifer', 'palm']).isRequired };

function DinoCountScene({ active, level, durationMs, label }) {
  return <div className={`dino-count-scene dino-count-scene--${level}`} role="img" aria-label={label} style={{ '--dino-duration': `${durationMs}ms` }}>
    <span className="dino-count-scene__sun" />
    <svg className="dino-count-scene__mountains" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40 L0 22 L12 8 L22 20 L34 4 L48 22 L58 12 L70 24 L82 6 L94 18 L100 14 L100 40 Z" fill="#8b8fb8" />
      <path d="M12 8 L16 13 L13 12 L10 14 Z M34 4 L39 10 L35 9 L31 11 Z M82 6 L87 12 L83 11 L79 13 Z" fill="#f4f4fb" />
      <path d="M0 40 L0 30 L10 20 L22 30 L38 16 L52 30 L64 22 L78 32 L90 22 L100 28 L100 40 Z" fill="#6f8d8a" />
    </svg>
    <div className="dino-count-scene__ground" />
    {trees.map(tree => <span key={tree.x} className="dino-count-scene__tree" style={{ left: `${tree.x}%`, '--tree-size': tree.size }}><Tree kind={tree.kind} /></span>)}
    {active.map(dino => {
      const walking = level === 'hard';
      const row = walking ? dino.lane : dinoCountSlots[dino.slot].row;
      const flip = walking && dino.facing === 'right';
      return <span
        key={dino.key}
        className={`dino-count-scene__dino dino-count-scene__dino--${row}${dino.longNeck ? ' dino-count-scene__dino--long-neck' : ''}${walking ? ' dino-count-scene__dino--walking' : ' dino-count-scene__dino--popping'}`}
        style={walking ? undefined : { left: `${dinoCountSlots[dino.slot].x}%` }}
      >
        <img src={dino.image} alt="" className={flip ? 'dino-count-scene__image--flipped' : undefined} />
      </span>;
    })}
  </div>;
}

const dinoType = PropTypes.shape({
  key: PropTypes.number.isRequired,
  image: PropTypes.string.isRequired,
  longNeck: PropTypes.bool.isRequired,
  facing: PropTypes.oneOf(['left', 'right']).isRequired,
  slot: PropTypes.number.isRequired,
  lane: PropTypes.oneOf(['front', 'back']).isRequired,
});

DinoCountScene.propTypes = {
  active: PropTypes.arrayOf(dinoType).isRequired,
  level: PropTypes.oneOf(['preview', 'easy', 'medium', 'hard']).isRequired,
  durationMs: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

export default DinoCountScene;
