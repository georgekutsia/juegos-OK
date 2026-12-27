import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import { gameRoutes } from '../../../data/gameRoutes';
import './ninjaLetters.css';

export default function ReadingSection({ returnToScreen }) {
  const { t } = useTranslation();
  return <section className="ninja-panel reading-menu" aria-labelledby="reading-title">
    <header><ButtonReturnComponent returnToScreen={returnToScreen} /><h2 id="reading-title">{t('readingSection')}</h2></header>
    <div className="reading-grid">
      <Link className="reading-tile" to={gameRoutes.ninjaLetters.path}>
        <img src="/img/games/letters/frogadier.png" alt="" />
        <strong>{t('ninjaLetters')}</strong>
      </Link>
      {[2, 3, 4, 5, 6].map(number => (
        <button className="reading-tile" key={number} type="button" disabled>
          <img src="/img/games/letters/book.svg" alt="" />
          <strong>{t('readingGameSlot', { number })}</strong>
          <small>{t('interactiveGameComingSoon')}</small>
        </button>
      ))}
    </div>
  </section>;
}
ReadingSection.propTypes = { returnToScreen: PropTypes.func.isRequired };
