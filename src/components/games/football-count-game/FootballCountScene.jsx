import PropTypes from 'prop-types';

const ballImage = '/img/games/football-count/football.png';

const ballPosition = ball => ball.destination === 'inside'
  ? { x: 41 + (ball.slot % 5) * 5.5, y: 66 + Math.floor(ball.slot / 5) * 6.7 }
  : { x: 81 + (ball.slot % 3) * 6.3, y: 77 + Math.floor(ball.slot / 3) * 10 };

function FootballCountScene({ active, landed, phase, stolen, total, fallDurationMs, label }) {
  const showRagnar = phase === 'stealing';

  return <div className={`football-count-scene${total > 10 ? ' football-count-scene--dense' : ''}`} role="img" aria-label={label} style={{ '--football-fall-duration': `${fallDurationMs}ms` }}>
    <span className="football-count-scene__cloud football-count-scene__cloud--one" />
    <span className="football-count-scene__cloud football-count-scene__cloud--two" />
    <span className="football-count-scene__grass" />
    <img className="football-count-scene__okina" src="/img/games/football-count/okina-football.png" alt="" />
    <div className="football-count-scene__basket-back" aria-hidden="true">
      <span className="football-count-scene__basket-interior" />
      <span className="football-count-scene__basket-back-rim" />
    </div>
    {landed.filter(ball => ball.destination === 'outside').map(ball => {
      const { x, y } = ballPosition(ball);
      return <img key={ball.id} src={ballImage} alt="" className="football-count-scene__ball football-count-scene__ball--landed" style={{ left: `${x}%`, top: `${y}%` }} />;
    })}
    {active.map(ball => {
      const { x, y } = ballPosition(ball);
      return <img key={ball.id} src={ballImage} alt="" className={`football-count-scene__ball football-count-scene__ball--falling${ball.destination === 'outside' ? ' football-count-scene__ball--bouncing' : ''}`} style={{ '--start-x': `${39 + (ball.id * 17) % 29}%`, '--end-x': `${x}%`, '--end-y': `${ball.destination === 'inside' ? 70 : y}%` }} />;
    })}
    <div className="football-count-scene__basket-front" aria-hidden="true">
      <span className="football-count-scene__basket-wall" />
      <span className="football-count-scene__basket-front-rim" />
    </div>
    {showRagnar && <div className="football-count-scene__ragnar">
      <img className="football-count-scene__ragnar-image" src="/img/games/football-count/ragnar.png" alt="" />
      {Array.from({ length: stolen }, (_, index) => <img key={index} className="football-count-scene__ragnar-ball" src={ballImage} alt="" style={{ left: `${8 + index * 18}%` }} />)}
    </div>}
  </div>;
}

const ballType = PropTypes.shape({ id: PropTypes.number.isRequired, destination: PropTypes.oneOf(['inside', 'outside']).isRequired, slot: PropTypes.number.isRequired });
FootballCountScene.propTypes = {
  active: PropTypes.arrayOf(ballType).isRequired,
  landed: PropTypes.arrayOf(ballType).isRequired,
  phase: PropTypes.string.isRequired,
  stolen: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  fallDurationMs: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
};

export default FootballCountScene;
