import { useContext } from 'react';
import PropTypes from 'prop-types';
import { Context } from '../../../shared/context';
import FinishConfetti from './FinishConfetti';
import './mathVictoryOkina.css';

const outfits = ['race', 'crane', 'coaster', 'balloon', 'train', 'elevator', 'farm', 'clown', 'football'];

function MathVictoryOkina({ outfit }) {
  const { t } = useContext(Context);
  return <div className="math-victory-okina">
    <img className="math-victory-okina__image" src={`/img/games/math-victories/okina-${outfit}.png`} alt={t('mathVictoryOkina', { role: t(`mathVictoryRole_${outfit}`) })} />
    <span className="math-victory-okina__confetti" aria-hidden="true"><FinishConfetti /></span>
  </div>;
}

MathVictoryOkina.propTypes = { outfit: PropTypes.oneOf(outfits).isRequired };

export default MathVictoryOkina;
