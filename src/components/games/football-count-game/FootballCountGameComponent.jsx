import { useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import MathVictoryOkina from '../add-subtract-game/MathVictoryOkina';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import { createFootballCountPlan, footballCountFallOptions, footballCountLaunchMs, footballCountMaximumOptions, footballCountRounds, footballCountStealMs } from '../../../data/footballCountGameData';
import FootballCountScene from './FootballCountScene';
import '../add-subtract-game/addSubtractGame.css';
import '../combine-two-game/combineTwoGame.css';
import './footballCountGame.css';

const emptyPlan = { balls: [], total: 0, missed: 0, stolen: 0, answer: 0 };

function FootballCountGameComponent({ returnToScreen, initialLevel = 'easy' }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = ['easy', 'medium', 'hard'].includes(initialLevel) ? initialLevel : 'easy';
  const [maximum, setMaximum] = useState(10);
  const [fallDurationMs, setFallDurationMs] = useState(2000);
  const [plan, setPlan] = useState(emptyPlan);
  const [active, setActive] = useState([]);
  const [landed, setLanded] = useState([]);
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
    ['/img/games/football-count/football.png', '/img/games/football-count/ragnar.png', '/img/games/math-victories/okina-football.png'].forEach(source => {
      const image = new Image();
      image.src = source;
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
    if (!gameReady || phase !== 'dropping') return undefined;
    const run = runRef.current;
    let nextIndex = 0;
    let flying = 0;
    const launch = () => {
      if (nextIndex >= plan.balls.length) return;
      const ball = plan.balls[nextIndex++];
      flying += 1;
      activeRef.current = [...activeRef.current, ball];
      setActive(activeRef.current);
      const timer = setTimeout(() => {
        if (run !== runRef.current) return;
        activeRef.current = activeRef.current.filter(item => item.id !== ball.id);
        setActive(activeRef.current);
        setLanded(previous => [...previous, ball]);
        flying -= 1;
        if (nextIndex === plan.balls.length && flying === 0) {
          const pause = setTimeout(() => {
            if (run === runRef.current) setPhase(level === 'hard' ? 'stealing' : 'answering');
          }, 700);
          timersRef.current.push(pause);
        }
      }, fallDurationMs);
      timersRef.current.push(timer);
    };
    launch();
    const interval = setInterval(launch, footballCountLaunchMs);
    return () => clearInterval(interval);
  }, [fallDurationMs, gameReady, level, phase, plan]);

  useEffect(() => {
    if (!gameReady || phase !== 'stealing') return undefined;
    const run = runRef.current;
    const timer = setTimeout(() => {
      if (run === runRef.current) setPhase('answering');
    }, footballCountStealMs);
    timersRef.current.push(timer);
    return () => clearTimeout(timer);
  }, [gameReady, phase]);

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
    setPlan(createFootballCountPlan(maximum, level));
    setActive([]);
    setLanded([]);
    setRound(nextRound);
    setAnswer('');
    setFeedback('');
    setPhase('dropping');
  };

  const validate = (value, explicit = false) => {
    if (!gameReady || phase !== 'answering' || processingRef.current) return;
    if (value !== '' && Number(value) === plan.answer) {
      processingRef.current = true;
      setFeedback('footballCountCorrect');
      const run = runRef.current;
      const timer = setTimeout(() => {
        if (run !== runRef.current) return;
        if (round < footballCountRounds) beginRound(round + 1);
        else setPhase('complete');
      }, 700);
      timersRef.current.push(timer);
    } else if (explicit) {
      setFeedback(value ? 'footballCountTryAgain' : 'footballCountEnterAnswer');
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

  const sceneLabel = t(phase === 'setup' ? 'footballCountScenePreview' : phase === 'stealing' ? 'footballCountSceneSteal' : 'footballCountScene');

  return <section className="combine-two-game football-count-game" aria-labelledby="football-count-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel football-count-game__panel">
      <header className="combine-two-game__header">
        <h2 id="football-count-title">{t('footballCount')}</h2>
        <span className="combine-two-game__level">{t(`addSubtract${level[0].toUpperCase()}${level.slice(1)}`)}</span>
        {phase !== 'setup' && <span className="football-count-game__progress">{t('footballCountProgress', { current: round, total: footballCountRounds })}</span>}
      </header>
      <div className="combine-two-game__scene football-count-game__scene">
        {phase === 'complete' ? <MathVictoryOkina outfit="football" />
          : <FootballCountScene active={active} landed={landed} phase={phase} stolen={plan.stolen} total={plan.total} fallDurationMs={fallDurationMs} label={sceneLabel} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup football-count-game__setup">
        <p>{t(`footballCountRule_${level}`)}</p>
        <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="footballCountChooseMaximum" options={footballCountMaximumOptions} />
        <fieldset><legend>{t('footballCountChooseSpeed')}</legend><div className="combine-two-game__time-options football-count-game__speed-options">
          {footballCountFallOptions.map(duration => <button key={duration} type="button" aria-pressed={fallDurationMs === duration} onClick={() => setFallDurationMs(duration)}>{t('footballCountSeconds', { seconds: duration / 1000 })}</button>)}
        </div></fieldset>
        <button type="button" className="addition-setup__start" onClick={() => beginRound(1)}>{t('footballCountStart')}</button>
      </div> : phase === 'complete' ? <div className="combine-two-game__complete football-count-game__complete" role="status">
        <h3>{t('footballCountComplete')}</h3>
        <button ref={replayRef} type="button" className="addition-setup__start" onClick={() => beginRound(1)}>{t('footballCountPlayAgain')}</button>
      </div> : phase === 'answering' ? <form className="football-count-game__controls" onSubmit={event => { event.preventDefault(); validate(answerRef.current, true); }} onKeyDown={handleKeyDown}>
        <div className="football-count-game__question"><label htmlFor="football-count-answer">{t(`footballCountQuestion_${level}`)}</label><input id="football-count-answer" ref={inputRef} type="text" inputMode="none" readOnly value={answer} aria-describedby="football-count-feedback" aria-invalid={feedback === 'footballCountTryAgain'} disabled={locked} /></div>
        <p id="football-count-feedback" className="combine-two-game__feedback" role="status">{feedback ? t(feedback) : '\u00a0'}</p>
        <div className="addition-number-pad football-count-game__keypad" role="group" aria-label={t('additionNumberPad')}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => <button key={number} type="button" disabled={locked} onClick={() => editAnswer(String(number))}>{number}</button>)}
          <button type="button" className="addition-number-pad__erase" aria-label={t('additionDeleteDigit')} disabled={locked || !answer} onClick={() => editAnswer('erase')}>⌫</button>
          <button type="button" className="addition-number-pad__zero" disabled={locked} onClick={() => editAnswer('0')}>0</button>
          <button type="submit" className="addition-number-pad__enter" aria-label={t('additionConfirmAnswer')} disabled={locked}>↵</button>
        </div>
      </form> : <p className="football-count-game__watch" role="status">{t(phase === 'stealing' ? 'footballCountWatchRagnar' : 'footballCountWatch')}</p>}
    </div>
  </section>;
}

FootballCountGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string };
export default FootballCountGameComponent;
