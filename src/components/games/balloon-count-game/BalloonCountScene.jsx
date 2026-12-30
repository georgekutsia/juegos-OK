import PropTypes from 'prop-types';

const lanePositions = [14, 37, 63, 86];

function Balloon({ color, lane, durationMs, preview = false }) {
  return <span className={`balloon-count-scene__balloon balloon-count-scene__balloon--${color}${preview ? ' balloon-count-scene__balloon--preview' : ''}`}
    style={{ left: `${lanePositions[lane]}%`, animationDuration: `${durationMs}ms` }}>
    <span className="balloon-count-scene__sway"><span className="balloon-count-scene__body" /><span className="balloon-count-scene__knot" /><span className="balloon-count-scene__string" /></span>
  </span>;
}

Balloon.propTypes = { color: PropTypes.string.isRequired, lane: PropTypes.number.isRequired, durationMs: PropTypes.number.isRequired, preview: PropTypes.bool };

function BalloonCountScene({ balloons, durationMs, preview = false, label }) {
  return <div className="balloon-count-scene" role="img" aria-label={label}>
    <span className="balloon-count-scene__cloud balloon-count-scene__cloud--one" aria-hidden="true" />
    <span className="balloon-count-scene__cloud balloon-count-scene__cloud--two" aria-hidden="true" />
    {preview ? [0, 1, 2].map((lane) => <Balloon key={lane} color="red" lane={lane} durationMs={0} preview />)
      : balloons.map(balloon => <Balloon key={balloon.id} color={balloon.color} lane={balloon.lane} durationMs={durationMs} />)}
  </div>;
}

BalloonCountScene.propTypes = {
  balloons: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.number, color: PropTypes.string, lane: PropTypes.number })).isRequired,
  durationMs: PropTypes.number.isRequired,
  preview: PropTypes.bool,
  label: PropTypes.string.isRequired,
};

export default BalloonCountScene;
