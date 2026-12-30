import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import MathVictoryOkina from '../add-subtract-game/MathVictoryOkina';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import {
  chainedTwoBoardMs, chainedTwoExitMs, chainedTwoFallMs, chainedTwoLevels, chainedTwoMoveMs, chainedTwoRabbitsPerTrip,
  chainedTwoTimeOptions, chainedTwoTrips, createChainedTwoProblem, destinationForAnswer, firstHeight, firstValue,
  isChainedTwoAnswer, isReachableFloor,
} from '../../../data/chainedTwoGameData';
import ElevatorScene from './ElevatorScene';
import { formatMathExpression } from '../../../data/mathExpressionData';
import '../add-subtract-game/addSubtractGame.css';
import '../combine-two-game/combineTwoGame.css';
import './chainedTwoGame.css';

function ChainedTwoGameComponent({ returnToScreen, initialLevel = 'easy', initialOperationSteps = 1 }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = chainedTwoLevels.find(item => item.id === initialLevel) ?? chainedTwoLevels[0];
  const [maximum, setMaximum] = useState(level.maximum);
  const [timeLimit, setTimeLimit] = useState(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [floor, setFloor] = useState(() => firstHeight(level.maximum));
  const [problem, setProblem] = useState(() => createChainedTwoProblem(firstValue(level.maximum), firstHeight(level.maximum), level.maximum, chainedTwoTrips, initialOperationSteps));
  const [side, setSide] = useState(() => Math.random() < 0.5 ? 'left' : 'right');
  const [answer, setAnswer] = useState('');
  const [phase, setPhase] = useState('setup');
  const [feedback, setFeedback] = useState('');
  const [trips, setTrips] = useState(0);
  const [wetRabbits, setWetRabbits] = useState(0);
  const [wetGroups, setWetGroups] = useState([]);
  const [timeUpDropped, setTimeUpDropped] = useState(false);
  const [run, setRun] = useState(0);
  const inputRef = useRef(null);
  const replayRef = useRef(null);
  const problemRef = useRef(problem);
  const tripsRef = useRef(0);
  const wetRef = useRef(0);
  const wetGroupIdRef = useRef(0);
  const processingRef = useRef(false);
  const deadlineRef = useRef(null);
  const pausedAtRef = useRef(null);
  const movementRef = useRef(null);
  const boardingRef = useRef(null);
  const exitRef = useRef(null);
  const fallRef = useRef(null);
  const timeupRef = useRef(false);
  const locked = phase !== 'playing';
  const rabbitsLeft = (chainedTwoTrips - trips) * chainedTwoRabbitsPerTrip;

  const addWetGroup = useCallback(count => {
    wetGroupIdRef.current += 1;
    setWetGroups(groups => [...groups, {
      id: wetGroupIdRef.current,
      count,
      side: Math.random() < 0.5 ? 'left' : 'right',
    }]);
  }, []);

  useEffect(() => () => {
    clearTimeout(movementRef.current);
    clearTimeout(boardingRef.current);
    clearTimeout(exitRef.current);
    clearTimeout(fallRef.current);
  }, []);

  const expireRound = useCallback(() => {
    if (timeupRef.current) return;
    timeupRef.current = true;
    clearTimeout(movementRef.current);
    clearTimeout(boardingRef.current);
    clearTimeout(exitRef.current);
    processingRef.current = true;
    setFeedback('chainedTimeUpFalling');
    addWetGroup((chainedTwoTrips - tripsRef.current) * chainedTwoRabbitsPerTrip);
    setPhase('timeupFalling');
    fallRef.current = setTimeout(() => {
      const stillInside = (chainedTwoTrips - tripsRef.current) * chainedTwoRabbitsPerTrip;
      wetRef.current += stillInside;
      setWetRabbits(wetRef.current);
      setTimeUpDropped(true);
      setPhase('timeup');
      fallRef.current = null;
    }, chainedTwoFallMs);
  }, [addWetGroup]);

  useEffect(() => {
    if (!gameReady) return undefined;
    if (phase === 'complete' || phase === 'timeup') replayRef.current?.focus({ preventScroll: true });
    if (phase !== 'playing') return undefined;
    const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [gameReady, phase, problem]);

  useEffect(() => {
    if (!gameReady || !level.timed || phase !== 'playing') return undefined;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setTimeRemaining(seconds);
      if (seconds === 0) expireRound();
    };
    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [expireRound, gameReady, level.timed, phase]);

  const startRound = () => {
    clearTimeout(movementRef.current);
    clearTimeout(boardingRef.current);
    clearTimeout(exitRef.current);
    clearTimeout(fallRef.current);
    const start = firstHeight(maximum);
    const next = createChainedTwoProblem(firstValue(maximum), start, maximum, chainedTwoTrips, initialOperationSteps);
    problemRef.current = next;
    tripsRef.current = 0;
    wetRef.current = 0;
    wetGroupIdRef.current = 0;
    timeupRef.current = false;
    processingRef.current = false;
    deadlineRef.current = level.timed ? Date.now() + timeLimit * 1000 : null;
    pausedAtRef.current = null;
    setTimeRemaining(timeLimit);
    setFloor(start);
    setProblem(next);
    setSide(Math.random() < 0.5 ? 'left' : 'right');
    setAnswer('');
    setFeedback('');
    setTrips(0);
    setWetRabbits(0);
    setWetGroups([]);
    setTimeUpDropped(false);
    setRun(previous => previous + 1);
    setPhase('playing');
  };

  const nextQuestion = (value, height) => {
    const resumeTimer = () => {
      if (pausedAtRef.current !== null) {
        deadlineRef.current += Date.now() - pausedAtRef.current;
        pausedAtRef.current = null;
      }
    };
    const nextTripsLeft = chainedTwoTrips - tripsRef.current;
    const next = createChainedTwoProblem(value, height, maximum, nextTripsLeft, initialOperationSteps);
    const place = next ? height : firstHeight(maximum);
    const question = next ?? createChainedTwoProblem(value, place, maximum, nextTripsLeft, initialOperationSteps);
    problemRef.current = question;
    setProblem(question);
    setSide(current => current === 'left' ? 'right' : 'left');
    setAnswer('');
    setFeedback('');
    if (next) {
      resumeTimer();
      processingRef.current = false;
      setPhase('playing');
    } else {
      setFloor(place);
      setPhase('resetting');
      movementRef.current = setTimeout(() => {
        movementRef.current = null;
        resumeTimer();
        processingRef.current = false;
        setPhase('playing');
      }, chainedTwoMoveMs);
    }
  };

  const finishTrip = (value, height, fell) => {
    const nextTrips = tripsRef.current + 1;
    tripsRef.current = nextTrips;
    setTrips(nextTrips);
    if (fell) {
      wetRef.current += chainedTwoRabbitsPerTrip;
      setWetRabbits(wetRef.current);
    }
    if (nextTrips === chainedTwoTrips) {
      setPhase('complete');
      return;
    }
    nextQuestion(value, height);
  };

  const moveElevator = (value, fell) => {
    processingRef.current = true;
    if (level.timed) pausedAtRef.current = Date.now();
    setFeedback(fell ? 'chainedSplash' : 'chainedCorrect');
    const destination = fell
      ? destinationForAnswer(floor, problemRef.current.sign, value, maximum)
      : problemRef.current.targetHeight;
    setFloor(destination);
    setPhase('moving');
    movementRef.current = setTimeout(() => {
      movementRef.current = null;
      if (fell) addWetGroup(chainedTwoRabbitsPerTrip);
      setPhase(fell ? 'falling' : 'boarding');
      boardingRef.current = setTimeout(() => {
        boardingRef.current = null;
        if (fell) {
          finishTrip(value, destination, true);
          return;
        }
        setPhase('departing');
        exitRef.current = setTimeout(() => {
          exitRef.current = null;
          finishTrip(value, destination, false);
        }, chainedTwoExitMs);
      }, fell ? chainedTwoFallMs : chainedTwoBoardMs);
    }, chainedTwoMoveMs);
  };

  const validate = (value, explicit = false) => {
    if (locked || processingRef.current) return;
    if (level.timed && Date.now() >= deadlineRef.current) return;
    if (isChainedTwoAnswer(value, problemRef.current)) {
      moveElevator(problemRef.current.result, false);
    } else if (explicit) {
      if (!value) setFeedback('chainedEnterAnswer');
      else if (!isReachableFloor(value, maximum)) {
        setFeedback('chainedWithinRange');
        setAnswer('');
      } else if (level.falling) moveElevator(Number(value), true);
      else {
        setFeedback('chainedTryAgain');
        setAnswer('');
      }
    }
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

  const displayedFloor = phase === 'setup' ? firstHeight(maximum) : floor;
  const visibleRabbits = timeUpDropped ? 0 : rabbitsLeft;
  const sceneLabel = phase === 'setup' ? t('chainedPreview') : t('chainedScene', { floor: displayedFloor, target: problem.targetHeight, left: visibleRabbits, wet: wetRabbits });
  const formattedTime = `${Math.floor(timeRemaining / 60)}:${String(timeRemaining % 60).padStart(2, '0')}`;

  return <section className="combine-two-game chained-game" aria-labelledby="chained-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel">
      <header className="combine-two-game__header">
        <h2 id="chained-title">{t('chainedTwo')}</h2>
        <span className="combine-two-game__level">{t(level.nameKey)}</span>
        <span className="chained-game__progress">{t('chainedTrips', { current: trips, total: chainedTwoTrips })}</span>
        {level.timed && phase !== 'setup' && <span className="combine-two-game__timer" role="timer" aria-label={t('chainedTimeRemaining', { time: formattedTime })}>{formattedTime}</span>}
      </header>
      <div className="combine-two-game__scene chained-game__scene">
        {phase === 'complete' ? <MathVictoryOkina outfit="elevator" />
          : <ElevatorScene key={run} floor={displayedFloor} target={['setup', 'complete', 'timeup', 'timeupFalling', 'resetting'].includes(phase) ? null : problem.targetHeight} maximum={maximum} side={side} phase={phase} rabbitsLeft={visibleRabbits} wetRabbits={wetRabbits} wetGroups={wetGroups} label={sceneLabel} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup chained-game__setup">
        <p>{t(level.falling ? 'chainedHardRule' : level.timed ? 'chainedMediumRule' : 'chainedEasyRule')}</p>
        <div className="combine-two-game__setup-options">
          <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="chainedChooseMaximum" />
          {level.timed && <fieldset>
            <legend>{t('chainedChooseTime')}</legend>
            <div className="combine-two-game__time-options chained-game__time-options">
              {chainedTwoTimeOptions.map(seconds => <button key={seconds} type="button" aria-pressed={timeLimit === seconds} onClick={() => setTimeLimit(seconds)}>{seconds === 30 ? t('chainedSeconds', { seconds }) : t('chainedMinutes', { minutes: seconds / 60 })}</button>)}
            </div>
          </fieldset>}
        </div>
        <button type="button" className="addition-setup__start" onClick={startRound}>{t('chainedStart')}</button>
      </div> : phase === 'complete' || phase === 'timeup' ? <div className="combine-two-game__complete chained-game__complete" role="status">
        <h3>{t(phase === 'timeup' ? 'chainedTimeUp' : 'chainedComplete', { dry: chainedTwoTrips * chainedTwoRabbitsPerTrip - wetRabbits, wet: wetRabbits })}</h3>
        <button ref={replayRef} type="button" className="addition-setup__start" onClick={startRound}>{t('chainedPlayAgain')}</button>
      </div> : <form className="chained-game__controls" onSubmit={event => { event.preventDefault(); validate(answer, true); }} onKeyDown={handleKeyDown}>
        <p className="chained-game__instruction">{t('chainedInstruction')}</p>
        <div className={`chained-game__equation${initialOperationSteps > 1 ? ' chained-game__equation--extended' : ''}`} aria-label={`${formatMathExpression(problem.numbers, problem.signs)} =`}>
          {problem.numbers.map((number, index) => <span aria-hidden="true" key={index}>{index > 0 && `${problem.signs[index - 1] === '-' ? '−' : '+'} `}{number}</span>)}<span aria-hidden="true">=</span>
          <input ref={inputRef} type="text" inputMode="none" readOnly value={answer} aria-label={t('chainedAnswer')} aria-describedby="chained-feedback" aria-invalid={feedback === 'chainedTryAgain' || feedback === 'chainedSplash'} disabled={locked} />
        </div>
        <p id="chained-feedback" className="combine-two-game__feedback" role="status">{feedback ? t(feedback) : t('chainedRemaining', { count: rabbitsLeft })}</p>
        <div className="addition-number-pad chained-game__keypad" role="group" aria-label={t('additionNumberPad')}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(number => <button key={number} type="button" disabled={locked} onClick={() => editAnswer(String(number))}>{number}</button>)}
          <button type="button" className="addition-number-pad__erase" aria-label={t('additionDeleteDigit')} disabled={locked || !answer} onClick={() => editAnswer('erase')}>⌫</button>
          <button type="button" className="addition-number-pad__zero" disabled={locked} onClick={() => editAnswer('0')}>0</button>
          <button type="submit" className="addition-number-pad__enter" aria-label={t('additionConfirmAnswer')} disabled={locked}>↵</button>
        </div>
      </form>}
    </div>
  </section>;
}

ChainedTwoGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string, initialOperationSteps: PropTypes.number };
export default ChainedTwoGameComponent;
