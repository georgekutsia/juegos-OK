import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import ElementAura from './ElementAura';
import ColorMicrophone from './ColorMicrophone';
import './ninjaLetters.css';

import { ninjaVocabulary } from '../../../data/ninjaVocabulary';
const evolutions = { frogadier: 'greninja', pikachu: 'raichu', charmander: 'charmeleon' };
const portrait = species => `/img/games/letters/${species}.png`;
const alphabet = Array.from('AEILMNOPRST');
function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeRounds(language, level, wordCount) {
  const eligible = ninjaVocabulary.filter(entry => entry[language].length > level);
  return shuffle(eligible).slice(0, wordCount).map(({ [language]: name, drawing, image }, i) => {
    const word = name.toUpperCase();
    const positions = level === 1 ? [i % 2 === 0 ? 0 : word.length - 1]
      : shuffle(Array.from({ length: word.length }, (_, position) => position)).slice(0, level).sort((a, b) => a - b);
    const gaps = positions.map(position => {
      const answer = word[position];
      const others = shuffle(alphabet.filter(letter => letter !== answer.normalize('NFD')[0])).slice(0, 2);
      return { position, answer, options: shuffle([answer, ...others]) };
    });
    return { word, drawing, image, gaps };
  });
}

function Session({ returnToScreen }) {
  const { t, i18n } = useTranslation();
  const [partner, setPartner] = useState('frogadier');
  const [streak, setStreak] = useState(0);
  const evolved = streak >= 5;
  const lastGap = useRef(null);
  const species = evolved ? evolutions[partner] : partner;
  const [level, setLevel] = useState(1);
  const newRounds = (count = level, wordCount = 8) => makeRounds(i18n.language === 'ger' ? 'ger' : 'esp', count, wordCount);
  const [rounds, setRounds] = useState(newRounds);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState([]);
  const round = rounds[index];
  const gap = round?.gaps[step];
  const solved = round && !gap;

  function choose(letter) {
    if (!gap || lastGap.current === gap) return;
    if (letter === gap.answer) {
      lastGap.current = gap;
      if (!evolved) setStreak(previous => previous + 1);
      setStep(step + 1);
      setMisses([]);
    } else {
      if (!evolved) setStreak(0);
      setMisses([...misses, letter]);
    }
  }

  useEffect(() => {
    if (!solved) return;
    // Allow the 1.03 s throw and impact to finish before replacing the word.
    const timer = window.setTimeout(() => {
      setIndex(previous => previous + 1);
      setStep(0);
      setMisses([]);
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [solved]);

  function replay(count = level, wordCount = rounds.length) {
    setStreak(0);
    lastGap.current = null;

    setLevel(count);
    setRounds(newRounds(count, wordCount));
    setIndex(0);
    setStep(0);
    setMisses([]);
  }
  return <section className="ninja-panel">
    <header><ButtonReturnComponent returnToScreen={returnToScreen} /><h2>{t('ninjaLetters')}</h2>
      {round && <span>{index + 1} / {rounds.length}</span>}
    </header>
    <div className="ninja-tools"><label className="ninja-level">{t('ninjaLevel')}
      <select value={level} onChange={event => replay(Number(event.target.value))}>
        {[1, 2, 3].map(count => <option key={count} value={count}>{t('ninjaLevelOption', { count })}</option>)}
      </select>
    </label>
    <label className="ninja-level">
      <select aria-label={t('ninjaPartner')} value={partner} onChange={event => {
        setPartner(event.target.value);
        replay();
      }}>
        {Object.keys(evolutions).map(id => <option key={id} value={id}>{t('ninjaSpecies.' + (id === partner ? species : id))}</option>)}
      </select>
    </label>
    <ColorMicrophone options={gap?.options || []} onSelect={option => {
      if (!gap) return;
      const letter = gap.options[option];
      if (!misses.includes(letter)) choose(letter);
    }} />
    </div>
    <details className="ninja-settings">
      <summary>{t('ninjaRoundSettings')}</summary>
      <div className="ninja-tools">
        <label className="ninja-level">{t('ninjaWordTarget')}
          <select value={rounds.length} onChange={event => replay(level, Number(event.target.value))}>
            {[5, 8, 10, 15, 20].map(value => <option value={value} key={value}>{value}</option>)}
          </select>
        </label>
      </div>
    </details>
    <p className={evolved ? "ninja-evolution ninja-evolution-complete" : "ninja-evolution"} role="status">{evolved
      ? t('ninjaEvolved', { name: t('ninjaSpecies.' + species) })
      : t('ninjaEvolutionGoal', { hits: streak, name: t('ninjaSpecies.' + evolutions[partner]) })}</p>
    {round ? <>
      <div data-species={species} data-type={partner} className={'ninja-pond' + (solved ? ' ninja-hit' : '') + (evolved ? ' ninja-powered' : '')}>
        <span className="ninja-actor">{(evolved || solved) && <ElementAura partner={partner} />}<img key={species} className={evolved ? "ninja-evolved" : undefined} src={portrait(species)} alt={t("ninjaSpecies." + species)} /></span>
        {solved && <>
          <span className="ninja-charge" aria-hidden="true" />
          {partner === 'pikachu' ? <span className="ninja-beam" aria-hidden="true">
            <svg viewBox="0 0 100 24" preserveAspectRatio="none" fill="none" strokeLinejoin="round">
              <path d="M0 0 22 10 18 2 49 15 44 6 72 18 68 10 100 24" stroke="#f4a51c" strokeWidth="5"/>
              <path d="M0 0 22 10 18 2 49 15 44 6 72 18 68 10 100 24" stroke="#fff9ac" strokeWidth="2"/>
            </svg>
          </span> : <span className={"ninja-star ninja-star-" + partner} aria-hidden="true" />}
          <span className="ninja-impact" aria-hidden="true" />
        </>}
        <span className="ninja-target" role="img" aria-label={round.word}>{round.image
          ? <img className="ninja-object" src={round.image} alt="" />
          : round.drawing}</span>
      </div>
      <p className={round.word.length > 9 ? "ninja-word ninja-word-long" : "ninja-word"} aria-live="polite">{Array.from(round.word, (letter, i) => {
        const order = round.gaps.findIndex(item => item.position === i);
        if (order < 0) return letter;
        if (order < step) return <b key={i}>{letter}</b>;
        return <span key={i} className={'ninja-gap' + (order === step ? ' ninja-current' : '')}>_</span>;
      })}</p>
      <p className="ninja-status" role="status">{solved ? t('ninjaCorrect')
        : misses.length ? t('ninjaRetry', { letter: misses[misses.length - 1] })
        : level === 1 ? t('ninjaPrompt') : t('ninjaGapPrompt', { current: step + 1, total: level })}</p>
      <div className="ninja-actions">{gap?.options.map((letter, color) => <button key={letter} type="button" className="ninja-option"
            disabled={misses.includes(letter)} onClick={() => choose(letter)}>
            {letter}<span className="ninja-color">{t('ninjaColors', { returnObjects: true })[color]}</span>{misses.includes(letter) && <small aria-hidden="true">×</small>}
          </button>)}</div>
    </> : <div className="ninja-finish"><img src={portrait(species)} alt={t("ninjaSpecies." + species)} />
      <h3>{t('ninjaFinish')}</h3><button type="button" autoFocus onClick={() => replay()}>{t('ninjaReplay')}</button>
    </div>}
  </section>;
}
Session.propTypes = {
  returnToScreen: PropTypes.func.isRequired,
};

export default function NinjaLetters({ returnToScreen }) {
  const { i18n } = useTranslation();
  return <Session key={i18n.language} returnToScreen={returnToScreen} />;
}
NinjaLetters.propTypes = { returnToScreen: PropTypes.func.isRequired };
