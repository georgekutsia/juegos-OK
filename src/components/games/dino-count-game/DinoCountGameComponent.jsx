import { useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import FinishConfetti from '../add-subtract-game/FinishConfetti';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import { createDinoCountPlan, dinoCountImage, dinoCountLongNecks, dinoCountMaximumOptions, dinoCountOthers, dinoCountRounds, dinoCountSpeedOptions } from '../../../data/dinoCountGameData';
import DinoCountScene from './DinoCountScene';
import '../add-subtract-game/addSubtractGame.css';
import '../add-subtract-game/mathVictoryOkina.css';
import '../combine-two-game/combineTwoGame.css';
import './dinoCountGame.css';

const emptyPlan = { dinos: [], answer: 0, others: 0 };
const previewDino = { ...dinoCountLongNecks.find(dino => dino.id === 'diplodocus'), key: -1, slot: 4, lane: 'front' };

function DinoCountGameComponent({ returnToScreen, initialLevel = 'easy' }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = ['easy', 'medium', 'hard'].includes(initialLevel) ? initialLevel : 'easy';
  const [maximum, setMaximum] = useState(10);
  const [durationMs, setDurationMs] = useState(2500);
  const [plan, setPlan] = useState(emptyPlan);
  const [active, setActive] = useState([]);
  const [phase, setPhase] = useState('setup');
  const [round, setRound] = useState(1);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef(null);
  const replayRef = useRef(null);
  const answerRef = useRef('');
  const activeRef = useRef([]);
  const runRef = useRef(0);
  const processingRef = useRef(false);
  const timersRef = useRef([]);
  const locked = phase !== 'answering' || processingRef.current;

  useEffect(() => {
    [...dinoCountLongNecks, ...dinoCountOthers].forEach(dino => {
      const image = new Image();
      image.src = dino.image;
    });
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => () => {
    runRef.current += 1;
    clearTimers();
  }, []);

  useEffect(() => {
    if (!gameReady || phase !== 'showing') return undefined;
    const run = runRef.current;
    let nextIndex = 0;
    let visible = 0;
    const launch = () => {
      if (nextIndex >= plan.dinos.length) return;
      const dino = plan.dinos[nextIndex++];
      visible += 1;
      activeRef.current = [...activeRef.current, dino];
      setActive(activeRef.current);
      const timer = setTimeout(() => {
        if (run !== runRef.current) return;
        activeRef.current = activeRef.current.filter(item => item.key !== dino.key);
        setActive(activeRef.current);
        visible -= 1;
        if (nextIndex === plan.dinos.length && visible === 0) {
          const pause = setTimeout(() => {
            if (run === runRef.current) setPhase('answering');
          }, 500);
          timersRef.current.push(pause);
        }
      }, durationMs);
      timersRef.current.push(timer);
    };
    launch();
    const interval = setInterval(launch, durationMs * (level === 'hard' ? 0.45 : 0.6));
    return () => clearInterval(interval);
  }, [durationMs, gameReady, level, phase, plan]);

  useEffect(() => {
    if (!gameReady) return undefined;
    if (phase === 'answering') {
      const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    if (phase === 'complete') replayRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [gameReady, phase]);

  const beginRound = nextRound => {
    runRef.current += 1;
    clearTimers();
    activeRef.current = [];
    answerRef.current = '';
    processingRef.current = false;
    setPlan(createDinoCountPlan(maximum, level));
    setActive([]);
    setRound(nextRound);
    setAnswer('');
    setFeedback('');
    setPhase('showing');
  };

  const validate = (value, explicit = false) => {
    if (!gameReady || phase !== 'answering' || processingRef.current) return;
    if (value !== '' && Number(value) === plan.answer) {
      processingRef.current = true;
      setFeedback('dinoCountCorrect');
      const run = runRef.current;
      const timer = setTimeout(() => {
        if (run !== runRef.current) return;
        if (round < dinoCountRounds) beginRound(round + 1);
        else setPhase('complete');
      }, 700);
      timersRef.current.push(timer);
    } else if (explicit) {
      setFeedback(value ? 'dinoCountTryAgain' : 'dinoCountEnterAnswer');
      if (value) {
        answerRef.current = '';
        setAnswer('');
      }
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

  const sceneLabel = t(phase === 'setup' ? 'dinoCountScenePreview' : `dinoCountScene_${level}`);

  return <section className="combine-two-game dino-count-game" aria-labelledby="dino-count-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel dino-count-game__panel">
      <header className="combine-two-game__header">
        <h2 id="dino-count-title">{t('dinoCount')}</h2>
        <span className="combine-two-game__level">{t(`addSubtract${level[0].toUpperCase()}${level.slice(1)}`)}</span>
        {phase !== 'setup' && <span className="dino-count-game__progress">{t('dinoCountProgress', { current: round, total: dinoCountRounds })}</span>}
      </header>
      <div className="combine-two-game__scene dino-count-game__scene">
        {phase === 'complete' ? <div className="math-victory-okina dino-count-game__victory">
          <img className="math-victory-okina__image" src={dinoCountImage('brachiosaurus')} alt={t('dinoCountVictory')} />
          <span className="math-victory-okina__confetti" aria-hidden="true"><FinishConfetti /></span>
        </div>
          : <DinoCountScene active={phase === 'setup' ? [previewDino] : active} level={phase === 'setup' ? 'preview' : level} durationMs={durationMs} label={sceneLabel} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup dino-count-game__setup">
        <p>{t(`dinoCountRule_${level}`)}</p>
        <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="dinoCountChooseMaximum" options={dinoCountMaximumOptions} />
        <fieldset><legend>{t('dinoCountChooseSpeed')}</legend><div className="combine-two-game__time-options dino-count-game__speed-options">
          {dinoCountSpeedOptions.map(duration => <button key={duration} type="button" aria-pressed={durationMs === duration} onClick={() => setDurationMs(duration)}>{t('dinoCountSeconds', { seconds: duration / 1000 })}</button>)}
        </div></fieldset>
        <button type="button" className="addition-setup__start" onClick={() => beginRound(1)}>{t('dinoCountStart')}</button>
      </div> : phase === 'complete' ? <div className="combine-two-game__complete dino-count-game__complete" role="status">
        <h3>{t('dinoCountComplete')}</h3>
        <button ref={replayRef} type="button" className="addition-setup__start" onClick={() => beginRound(1)}>{t('dinoCountPlayAgain')}</button>
      </div> : phase === 'answering' ? <form className="dino-count-game__controls" onSubmit={event => { event.preventDefault(); validate(answerRef.current, true); }} onKeyDown={handleKeyDown}>
        <div className="dino-count-game__question"><label htmlFor="dino-count-answer">{t('dinoCountQuestion')}</label><input id="dino-count-answer" ref={inputRef} type="text" inputMode="none" readOnly value={answer} aria-describedby="dino-count-feedback" aria-invalid={feedback === 'dinoCountTryAgain'} disabled={locked} /></div>
        <p id="dino-count-feedback" className="combine-two-game__feedback" role="status">{feedback ? t(feedback) : ' '}</p>
        <div className="addition-number-pad dino-count-game__keypad" role="group" aria-label={t('additionNumberPad')}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => <button key={number} type="button" disabled={locked} onClick={() => editAnswer(String(number))}>{number}</button>)}
          <button type="button" className="addition-number-pad__erase" aria-label={t('additionDeleteDigit')} disabled={locked || !answer} onClick={() => editAnswer('erase')}>⌫</button>
          <button type="button" className="addition-number-pad__zero" disabled={locked} onClick={() => editAnswer('0')}>0</button>
          <button type="submit" className="addition-number-pad__enter" aria-label={t('additionConfirmAnswer')} disabled={locked}>↵</button>
        </div>
      </form> : <p className="dino-count-game__watch" role="status">{t('dinoCountWatch')}</p>}
    </div>
  </section>;
}

DinoCountGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string };
export default DinoCountGameComponent;
