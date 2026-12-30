import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import MathVictoryOkina from '../add-subtract-game/MathVictoryOkina';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import { createFarmChange, createInitialFarm, farmMaximumOptions, farmRounds, farmTimeOptions, farmTransitionMs } from '../../../data/farmAgitatedGameData';
import FarmScene from './FarmScene';
import '../add-subtract-game/addSubtractGame.css';
import '../combine-two-game/combineTwoGame.css';
import './farmAgitatedGame.css';

const previewAnimals = [{ id: 1, species: 'cow', slot: 0 }, { id: 2, species: 'chicken', slot: 0 }, { id: 3, species: 'pig', slot: 0 }, { id: 4, species: 'duck', slot: 0 }];

function FarmAgitatedGameComponent({ returnToScreen, initialLevel = 'easy' }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = ['easy', 'medium', 'hard'].includes(initialLevel) ? initialLevel : 'easy';
  const timed = level !== 'easy';
  const [maximum, setMaximum] = useState(10);
  const [timeLimit, setTimeLimit] = useState(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [animals, setAnimals] = useState(previewAnimals);
  const [change, setChange] = useState(null);
  const [lastChange, setLastChange] = useState(null);
  const [phase, setPhase] = useState('setup');
  const [round, setRound] = useState(1);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef(null);
  const replayRef = useRef(null);
  const animalsRef = useRef(previewAnimals);
  const roundRef = useRef(1);
  const processingRef = useRef(false);
  const deadlineRef = useRef(null);
  const pendingRef = useRef(null);
  const timerRef = useRef(null);
  const locked = phase !== 'playing';

  useEffect(() => () => { clearTimeout(pendingRef.current); clearInterval(timerRef.current); }, []);

  useEffect(() => {
    if (!gameReady) return undefined;
    if (phase === 'playing') {
      const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    if (phase === 'complete' || phase === 'timeup') replayRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [gameReady, phase, round]);

  useEffect(() => {
    clearInterval(timerRef.current);
    if (!gameReady || !timed || phase !== 'playing') return undefined;
    const tick = () => {
      if (processingRef.current) return;
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setTimeRemaining(remaining);
      if (remaining === 0) {
        processingRef.current = true;
        setFeedback('farmTimeUp');
        setPhase('timeup');
      }
    };
    tick();
    timerRef.current = setInterval(tick, 100);
    return () => clearInterval(timerRef.current);
  }, [gameReady, phase, timed]);

  const start = () => {
    clearTimeout(pendingRef.current);
    const initial = createInitialFarm(maximum);
    animalsRef.current = initial;
    roundRef.current = 1;
    processingRef.current = true;
    deadlineRef.current = null;
    setAnimals(initial);
    setChange(null);
    setLastChange(null);
    setRound(1);
    setAnswer('');
    setFeedback('');
    setTimeRemaining(timeLimit);
    setPhase('entering');
    pendingRef.current = setTimeout(() => {
      deadlineRef.current = Date.now() + timeLimit * 1000;
      processingRef.current = false;
      setPhase('playing');
    }, 750);
  };

  const acceptAnswer = useCallback(() => {
    if (processingRef.current) return;
    processingRef.current = true;
    setFeedback('farmCorrect');
    if (roundRef.current === farmRounds) {
      animalsRef.current = [];
      setAnimals([]);
      setChange(null);
      setPhase('complete');
      return;
    }
    const next = createFarmChange(level, animalsRef.current, maximum);
    const remaining = timed ? Math.max(0, deadlineRef.current - Date.now()) : 0;
    setChange(next);
    setLastChange(next);
    setAnimals([...animalsRef.current, ...next.arrivals]);
    setPhase('changing');
    pendingRef.current = setTimeout(() => {
      animalsRef.current = next.after;
      roundRef.current += 1;
      setAnimals(next.after);
      setChange(null);
      setRound(roundRef.current);
      setAnswer('');
      setFeedback('');
      deadlineRef.current = Date.now() + remaining;
      processingRef.current = false;
      setPhase('playing');
    }, farmTransitionMs);
  }, [level, maximum, timed]);

  const validate = (value, explicit = false) => {
    if (locked || processingRef.current || (timed && Date.now() >= deadlineRef.current)) return;
    if (value !== '' && Number(value) === animalsRef.current.length) acceptAnswer();
    else if (explicit) setFeedback(value ? 'farmTryAgain' : 'farmEnterAnswer');
  };

  const editAnswer = digit => {
    if (locked || processingRef.current) return;
    const next = digit === 'erase' ? answer.slice(0, -1) : (answer + digit).slice(0, String(maximum).length);
    setAnswer(next);
    setFeedback('');
    validate(next);
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const handleKeyDown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^\d$/.test(event.key) || event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      editAnswer(/^\d$/.test(event.key) ? event.key : 'erase');
    } else if (event.key === 'Enter' && event.target === inputRef.current) {
      event.preventDefault();
      validate(answer, true);
    }
  };

  const shownChange = change ?? lastChange;
  const eventText = shownChange ? shownChange.removing.length && shownChange.arrivals.length ? t('farmBoth', { leaving: shownChange.removing.length, leavingAnimal: t(`farmAnimal_${shownChange.removing[0].species}`), arriving: shownChange.arrivals.length, arrivingAnimal: t(`farmAnimal_${shownChange.arrivals[0].species}`) })
    : shownChange.removing.length ? t('farmLeaving', { count: shownChange.removing.length, animal: t(`farmAnimal_${shownChange.removing[0].species}`) })
      : t('farmArriving', { count: shownChange.arrivals.length, animal: t(`farmAnimal_${shownChange.arrivals[0].species}`) })
    : t('farmCount');
  const formattedTime = `${Math.floor(timeRemaining / 60)}:${String(timeRemaining % 60).padStart(2, '0')}`;

  return <section className="combine-two-game farm-game" aria-labelledby="farm-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel farm-game__panel">
      <header className="combine-two-game__header">
        <h2 id="farm-title">{t('farmAgitated')}</h2>
        <span className="combine-two-game__level">{t(`addSubtract${level[0].toUpperCase()}${level.slice(1)}`)}</span>
        {phase !== 'setup' && <span className="farm-game__progress">{t('farmProgress', { current: round, total: farmRounds })}</span>}
        {timed && phase !== 'setup' && <span className="combine-two-game__timer" role="timer" aria-label={t('farmTimeRemaining', { time: formattedTime })}>{formattedTime}</span>}
      </header>
      <div className="combine-two-game__scene farm-game__scene">
        {phase === 'complete' ? <MathVictoryOkina outfit="farm" />
          : <FarmScene animals={animals} change={change} phase={phase} maximum={maximum} label={t('farmScene')} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup farm-game__setup">
        <p>{t(`farmRule_${level}`)}</p>
        <div className="combine-two-game__setup-options">
          <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="farmChooseMaximum" options={farmMaximumOptions} />
          {timed && <fieldset><legend>{t('farmChooseTime')}</legend><div className="combine-two-game__time-options farm-game__time-options">
            {farmTimeOptions.map(seconds => <button key={seconds} type="button" aria-pressed={timeLimit === seconds} onClick={() => setTimeLimit(seconds)}>{t('farmMinutes', { minutes: seconds / 60 })}</button>)}
          </div></fieldset>}
        </div>
        <button type="button" className="addition-setup__start" onClick={start}>{t('farmStart')}</button>
      </div> : phase === 'complete' || phase === 'timeup' ? <div className="combine-two-game__complete farm-game__complete" role="status">
        <h3>{t(phase === 'complete' ? 'farmComplete' : 'farmTimeUp')}</h3>
        <button ref={replayRef} type="button" className="addition-setup__start" onClick={start}>{t('farmPlayAgain')}</button>
      </div> : <form className="farm-game__controls" onSubmit={event => { event.preventDefault(); validate(answer, true); }} onKeyDown={handleKeyDown}>
        <p className="farm-game__event" aria-live="polite">{eventText}</p>
        <div className="farm-game__question"><label htmlFor="farm-answer">{t('farmQuestion')}</label><input id="farm-answer" ref={inputRef} type="text" inputMode="none" readOnly value={answer} aria-describedby="farm-feedback" aria-invalid={feedback === 'farmTryAgain'} disabled={locked} /></div>
        <p id="farm-feedback" className="combine-two-game__feedback" role="status">{feedback ? t(feedback) : '\u00a0'}</p>
        <div className="addition-number-pad farm-game__keypad" role="group" aria-label={t('additionNumberPad')}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => <button key={number} type="button" disabled={locked} onClick={() => editAnswer(String(number))}>{number}</button>)}
          <button type="button" className="addition-number-pad__erase" aria-label={t('additionDeleteDigit')} disabled={locked || !answer} onClick={() => editAnswer('erase')}>⌫</button>
          <button type="button" className="addition-number-pad__zero" disabled={locked} onClick={() => editAnswer('0')}>0</button>
          <button type="submit" className="addition-number-pad__enter" aria-label={t('additionConfirmAnswer')} disabled={locked}>↵</button>
        </div>
      </form>}
    </div>
  </section>;
}

FarmAgitatedGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string };
export default FarmAgitatedGameComponent;
