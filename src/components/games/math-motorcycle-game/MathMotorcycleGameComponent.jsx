import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import ButtonReturnComponent from '../../buttons/button-return/ButtonReturnComponent';
import MathMaximumSelector from '../add-subtract-game/MathMaximumSelector';
import MathVictoryOkina from '../add-subtract-game/MathVictoryOkina';
import { Context } from '../../../shared/context';
import { useGameReady } from '../../../shared/gameReadyContext';
import { createMotorcycleProblem, motorcycleApproachMs, motorcycleCrashMs, motorcycleForksToWin, motorcycleMaximumOptions, motorcycleRideMs, motorcycleTimeOptions } from '../../../data/mathMotorcycleGameData';
import MotorcycleRoadScene from './MotorcycleRoadScene';
import { formatMathExpression } from '../../../data/mathExpressionData';
import '../add-subtract-game/addSubtractGame.css';
import '../combine-two-game/combineTwoGame.css';
import './mathMotorcycleGame.css';

function MathMotorcycleGameComponent({ returnToScreen, initialLevel = 'easy', initialOperationSteps = 1 }) {
  const { t } = useContext(Context);
  const gameReady = useGameReady();
  const level = ['easy', 'medium', 'hard'].includes(initialLevel) ? initialLevel : 'easy';
  const [maximum, setMaximum] = useState(10);
  const [timeLimit, setTimeLimit] = useState(10);
  const [timeRemaining, setTimeRemaining] = useState(10);
  const [problem, setProblem] = useState(() => createMotorcycleProblem(10, level, initialOperationSteps));
  const [phase, setPhase] = useState('setup');
  const [correct, setCorrect] = useState(0);
  const [approach, setApproach] = useState(0);
  const [selectedSide, setSelectedSide] = useState(null);
  const problemRef = useRef(problem);
  const correctRef = useRef(0);
  const processingRef = useRef(false);
  const deadlineRef = useRef(null);
  const flowRef = useRef(null);
  const leftRef = useRef(null);
  const replayRef = useRef(null);

  useEffect(() => () => clearTimeout(flowRef.current), []);

  useEffect(() => {
    if (!gameReady) return undefined;
    if (phase === 'choosing') {
      const frame = requestAnimationFrame(() => leftRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    if (phase === 'lost' || phase === 'complete') replayRef.current?.focus({ preventScroll: true });
    return undefined;
  }, [gameReady, phase, problem]);

  const approachNextFork = useCallback(() => {
    const next = createMotorcycleProblem(maximum, level, initialOperationSteps);
    problemRef.current = next;
    setProblem(next);
    setSelectedSide(null);
    setApproach(0);
    setTimeRemaining(timeLimit);
    processingRef.current = false;
    setPhase('approaching');
    flowRef.current = setTimeout(() => {
      deadlineRef.current = level === 'hard' ? Date.now() + timeLimit * 1000 : null;
      setPhase('choosing');
    }, motorcycleApproachMs);
  }, [initialOperationSteps, level, maximum, timeLimit]);

  const start = () => {
    clearTimeout(flowRef.current);
    correctRef.current = 0;
    setCorrect(0);
    approachNextFork();
  };

  const crash = useCallback(side => {
    if (processingRef.current) return;
    processingRef.current = true;
    setSelectedSide(side);
    setPhase('crashing');
    flowRef.current = setTimeout(() => setPhase('lost'), motorcycleCrashMs);
  }, []);

  useEffect(() => {
    if (!gameReady || level !== 'hard' || phase !== 'choosing') return undefined;
    const tick = () => {
      if (processingRef.current) return;
      const remaining = Math.max(0, deadlineRef.current - Date.now());
      setTimeRemaining(Math.ceil(remaining / 1000));
      setApproach(1 - remaining / (timeLimit * 1000));
      if (remaining === 0) crash(problemRef.current.wrongSide);
    };
    tick();
    const interval = setInterval(tick, 50);
    return () => clearInterval(interval);
  }, [crash, gameReady, level, phase, timeLimit]);

  const choose = useCallback(side => {
    if (!gameReady || phase !== 'choosing' || processingRef.current) return;
    if (level === 'hard' && Date.now() >= deadlineRef.current) {
      crash(problemRef.current.wrongSide);
      return;
    }
    if (side !== problemRef.current.correctSide) {
      crash(side);
      return;
    }
    processingRef.current = true;
    setSelectedSide(side);
    setPhase('riding');
    flowRef.current = setTimeout(() => {
      correctRef.current += 1;
      setCorrect(correctRef.current);
      if (correctRef.current === motorcycleForksToWin) setPhase('complete');
      else approachNextFork();
    }, motorcycleRideMs);
  }, [approachNextFork, crash, gameReady, level, phase]);

  useEffect(() => {
    if (!gameReady || phase !== 'choosing') return undefined;
    const onKeyDown = event => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'ArrowLeft' || event.key === '1') { event.preventDefault(); choose('left'); }
      if (event.key === 'ArrowRight' || event.key === '2') { event.preventDefault(); choose('right'); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choose, gameReady, phase]);

  const sceneLabel = t('motorcycleScene');
  const expression = formatMathExpression(problem.numbers, problem.signs);
  const equationLabel = t('motorcycleEquation', { expression });

  return <section className="combine-two-game motorcycle-game" aria-labelledby="motorcycle-title">
    <div className="buttons-position-absolute"><ButtonReturnComponent returnToScreen={returnToScreen} /></div>
    <div className="combine-two-game__panel motorcycle-game__panel">
      <header className="combine-two-game__header">
        <h2 id="motorcycle-title">{t('mathMotorcycle')}</h2>
        <span className="combine-two-game__level">{t(`addSubtract${level[0].toUpperCase()}${level.slice(1)}`)}</span>
        {phase !== 'setup' && <span className="motorcycle-game__progress">{t('motorcycleProgress', { current: correct, total: motorcycleForksToWin })}</span>}
        {level === 'hard' && phase === 'choosing' && <span className="combine-two-game__timer" role="timer" aria-label={t('motorcycleTimeRemaining', { seconds: timeRemaining })}>{timeRemaining} s</span>}
      </header>
      <div className="combine-two-game__scene motorcycle-game__scene">
        {phase === 'complete' ? <MathVictoryOkina outfit="race" /> : <MotorcycleRoadScene problem={problem} phase={phase} approach={approach} selectedSide={selectedSide} label={sceneLabel} />}
      </div>
      {phase === 'setup' ? <div className="combine-two-game__setup motorcycle-game__setup">
        <p>{t(`motorcycleRule_${level}`)}</p>
        <div className="combine-two-game__setup-options">
          <MathMaximumSelector maximum={maximum} onChange={setMaximum} labelKey="motorcycleChooseMaximum" options={motorcycleMaximumOptions} />
          {level === 'hard' && <fieldset><legend>{t('motorcycleChooseTime')}</legend><div className="combine-two-game__time-options motorcycle-game__time-options">
            {motorcycleTimeOptions.map(seconds => <button key={seconds} type="button" aria-pressed={timeLimit === seconds} onClick={() => setTimeLimit(seconds)}>{seconds} s</button>)}
          </div></fieldset>}
        </div>
        <button type="button" className="addition-setup__start" onClick={start}>{t('motorcycleStart')}</button>
      </div> : phase === 'complete' || phase === 'lost' ? <div className="combine-two-game__complete motorcycle-game__complete" role="status">
        <h3>{t(phase === 'complete' ? 'motorcycleComplete' : 'motorcycleLost')}</h3>
        <button ref={replayRef} type="button" className="addition-setup__start" onClick={start}>{t('motorcyclePlayAgain')}</button>
      </div> : phase === 'approaching' ? <div className="motorcycle-game__controls motorcycle-game__controls--travel" role="status">{t('motorcycleApproaching')}</div> : <div className={`motorcycle-game__controls motorcycle-game__controls--${phase}`}>
        {phase === 'choosing' && <p className="motorcycle-game__instruction">{t('motorcycleInstruction')}</p>}
        {phase === 'choosing' && <div className={`motorcycle-game__equation${initialOperationSteps > 1 ? ' motorcycle-game__equation--extended' : ''}`} aria-label={equationLabel}><span aria-hidden="true">{expression} = ?</span></div>}
        <p className="combine-two-game__feedback" role="status">{phase === 'riding' ? t('motorcycleCorrect') : phase === 'crashing' ? t('motorcycleCrash') : '\u00a0'}</p>
        {phase === 'choosing' && <div className="motorcycle-game__choices">
          <button ref={leftRef} type="button" disabled={phase !== 'choosing'} onClick={() => choose('left')} aria-label={t('motorcycleChoice', { side: t('motorcycleLeft'), number: problem.left })}>← <strong>{problem.left}</strong></button>
          <button type="button" disabled={phase !== 'choosing'} onClick={() => choose('right')} aria-label={t('motorcycleChoice', { side: t('motorcycleRight'), number: problem.right })}><strong>{problem.right}</strong> →</button>
        </div>}
      </div>}
    </div>
  </section>;
}

MathMotorcycleGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string, initialOperationSteps: PropTypes.number };
export default MathMotorcycleGameComponent;
