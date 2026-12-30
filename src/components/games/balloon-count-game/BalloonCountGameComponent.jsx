import { useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import MathVictoryOkina from '../add-subtract-game/MathVictoryOkina';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import { balloonCountLaunchEveryMs, balloonCountMaxVisible, balloonCountMaximumOptions, balloonCountPaletteOptions, balloonCountRounds, balloonCountSpeedOptions, createBalloonCountPlan } from '../../../data/balloonCountGameData';
import BalloonCountScene from './BalloonCountScene';
import '../add-subtract-game/addSubtractGame.css';
import '../combine-two-game/combineTwoGame.css';
import './balloonCountGame.css';

const defaultPlan = { balloons: [], colors: ['red'], counts: { red: 0 }, target: 'red' };

function BalloonCountGameComponent({ returnToScreen, initialLevel = 'easy' }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = ['easy', 'medium', 'hard'].includes(initialLevel) ? initialLevel : 'easy';
  const [maximum, setMaximum] = useState(10);
  const [speed, setSpeed] = useState('normal');
  const [paletteCount, setPaletteCount] = useState(2);
  const [plan, setPlan] = useState(defaultPlan);
  const [active, setActive] = useState([]);
  const [phase, setPhase] = useState('setup');
  const [round, setRound] = useState(1);
  const [targetIndex, setTargetIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef(null);
  const replayRef = useRef(null);
  const activeRef = useRef([]);
  const nextRef = useRef(0);
  const targetIndexRef = useRef(0);
  const answerRef = useRef('');
  const processingRef = useRef(false);
  const timeoutsRef = useRef([]);
  const speedOption = balloonCountSpeedOptions.find(option => option.id === speed) ?? balloonCountSpeedOptions[1];
  const targetColor = level === 'easy' ? 'red' : level === 'medium' ? plan.target : plan.colors[targetIndex] ?? 'red';
  const locked = phase !== 'answering' || processingRef.current;

  useEffect(() => {
    ['/img/games/balloon-count/okina-clown-thinking.png', '/img/games/math-victories/okina-clown.png'].forEach(source => {
      const image = new Image();
      image.src = source;
    });
  }, []);

  useEffect(() => () => timeoutsRef.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!gameReady) return undefined;
    if (phase === 'answering') {
      const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    if (phase === 'complete') replayRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [gameReady, phase, targetIndex]);

  useEffect(() => {
    if (!gameReady || phase !== 'floating') return undefined;
    const launch = () => {
      if (nextRef.current >= plan.balloons.length) {
        if (activeRef.current.length === 0) setPhase('answering');
        return;
      }
      if (activeRef.current.length >= balloonCountMaxVisible) return;
      const freeLanes = [0, 1, 2, 3].filter(lane => !activeRef.current.some(balloon => balloon.lane === lane));
      const lane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
      const balloon = { ...plan.balloons[nextRef.current], lane };
      nextRef.current += 1;
      activeRef.current = [...activeRef.current, balloon];
      setActive(activeRef.current);
      const timeout = setTimeout(() => {
        activeRef.current = activeRef.current.filter(item => item.id !== balloon.id);
        setActive(activeRef.current);
        if (nextRef.current >= plan.balloons.length && activeRef.current.length === 0) setPhase('answering');
      }, speedOption.durationMs);
      timeoutsRef.current.push(timeout);
    };
    launch();
    const interval = setInterval(launch, balloonCountLaunchEveryMs);
    return () => clearInterval(interval);
  }, [gameReady, phase, plan, speedOption.durationMs]);

  const beginRound = nextRound => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
    activeRef.current = [];
    nextRef.current = 0;
    targetIndexRef.current = 0;
    answerRef.current = '';
    processingRef.current = false;
    setPlan(createBalloonCountPlan(maximum, level, paletteCount));
    setActive([]);
    setRound(nextRound);
    setTargetIndex(0);
    setAnswer('');
    setFeedback('');
    setPhase('floating');
  };

  const start = () => beginRound(1);

  const validate = (value, explicit = false) => {
    if (phase !== 'answering' || processingRef.current || !gameReady) return;
    if (value !== '' && Number(value) === plan.counts[targetColor]) {
      processingRef.current = true;
      setFeedback('balloonCountCorrect');
      const timeout = setTimeout(() => {
        if (level === 'hard' && targetIndexRef.current < plan.colors.length - 1) {
          targetIndexRef.current += 1;
          setTargetIndex(targetIndexRef.current);
          answerRef.current = '';
          setAnswer('');
          setFeedback('');
          processingRef.current = false;
        } else if (round < balloonCountRounds) beginRound(round + 1);
        else setPhase('complete');
      }, 550);
      timeoutsRef.current.push(timeout);
    } else if (explicit) {
      setFeedback(value ? 'balloonCountTryAgain' : 'balloonCountEnterAnswer');
      if (value) { answerRef.current = ''; setAnswer(''); }
    }
  };

  const editAnswer = digit => {
    if (locked) return;
    const next = digit === 'erase' ? answerRef.current.slice(0, -1) : (answerRef.current + digit).slice(0, String(maximum).length);
    answerRef.current = next;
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
      validate(answerRef.current, true);
    }
  };

  return <section className="combine-two-game balloon-count-game" aria-labelledby="balloon-count-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel balloon-count-game__panel">
      <header className="combine-two-game__header">
        <h2 id="balloon-count-title">{t('balloonCount')}</h2>
        <span className="combine-two-game__level">{t(`addSubtract${level[0].toUpperCase()}${level.slice(1)}`)}</span>
        {phase !== 'setup' && <span className="balloon-count-game__progress">{t('balloonCountRoundProgress', { current: round, total: balloonCountRounds })}</span>}
        {phase === 'answering' && level === 'hard' && <span className="balloon-count-game__progress">{t('balloonCountColorProgress', { current: targetIndex + 1, total: plan.colors.length })}</span>}
      </header>
      <div className="combine-two-game__scene balloon-count-game__scene">
        {phase === 'complete' ? <MathVictoryOkina outfit="clown" />
          : phase === 'answering' ? <div className="balloon-count-game__thinking"><img src="/img/games/balloon-count/okina-clown-thinking.png" alt={t('balloonCountOkinaThinking')} /></div>
            : <BalloonCountScene balloons={active} durationMs={speedOption.durationMs} preview={phase === 'setup'} label={t('balloonCountScene')} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup balloon-count-game__setup">
        <p>{t(`balloonCountRule_${level}`)}</p>
        <div className="combine-two-game__setup-options">
          <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="balloonCountChooseMaximum" options={balloonCountMaximumOptions} />
          <fieldset><legend>{t('balloonCountChooseSpeed')}</legend><div className="combine-two-game__time-options balloon-count-game__options">
            {balloonCountSpeedOptions.map(option => <button key={option.id} type="button" aria-pressed={speed === option.id} onClick={() => setSpeed(option.id)}>{t(`balloonCountSpeed_${option.id}`)}</button>)}
          </div></fieldset>
          {level === 'medium' && <fieldset><legend>{t('balloonCountChooseColors')}</legend><div className="combine-two-game__time-options balloon-count-game__options">
            {balloonCountPaletteOptions.map(count => <button key={count} type="button" aria-pressed={paletteCount === count} onClick={() => setPaletteCount(count)}>{count}</button>)}
          </div></fieldset>}
        </div>
        <button type="button" className="addition-setup__start" onClick={start}>{t('balloonCountStart')}</button>
      </div> : phase === 'floating' ? <p className="balloon-count-game__watch" role="status">{t('balloonCountWatch')}</p>
        : phase === 'complete' ? <div className="combine-two-game__complete balloon-count-game__complete" role="status">
          <h3>{t('balloonCountComplete')}</h3>
          <button ref={replayRef} type="button" className="addition-setup__start" onClick={start}>{t('balloonCountPlayAgain')}</button>
        </div> : <form className="balloon-count-game__controls" onSubmit={event => { event.preventDefault(); validate(answerRef.current, true); }} onKeyDown={handleKeyDown}>
          <div className="balloon-count-game__question"><label htmlFor="balloon-count-answer">{t('balloonCountQuestion', { color: t(`balloonCountColor_${targetColor}`) })}</label><span className={`balloon-count-game__swatch balloon-count-game__swatch--${targetColor}`} aria-hidden="true" /><input id="balloon-count-answer" ref={inputRef} type="text" inputMode="none" readOnly value={answer} aria-describedby="balloon-count-feedback" aria-invalid={feedback === 'balloonCountTryAgain'} disabled={locked} /></div>
          <p id="balloon-count-feedback" className="combine-two-game__feedback" role="status">{feedback ? t(feedback) : '\u00a0'}</p>
          <div className="addition-number-pad balloon-count-game__keypad" role="group" aria-label={t('additionNumberPad')}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => <button key={number} type="button" disabled={locked} onClick={() => editAnswer(String(number))}>{number}</button>)}
            <button type="button" className="addition-number-pad__erase" aria-label={t('additionDeleteDigit')} disabled={locked || !answer} onClick={() => editAnswer('erase')}>⌫</button>
            <button type="button" className="addition-number-pad__zero" disabled={locked} onClick={() => editAnswer('0')}>0</button>
            <button type="submit" className="addition-number-pad__enter" aria-label={t('additionConfirmAnswer')} disabled={locked}>↵</button>
          </div>
        </form>}
    </div>
  </section>;
}

BalloonCountGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string };
export default BalloonCountGameComponent;
