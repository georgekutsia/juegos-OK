import PropTypes from 'prop-types';
import { chainedTwoBoardMs, chainedTwoExitMs, chainedTwoFallMs, chainedTwoMoveMs, floorY } from '../../../data/chainedTwoGameData';
import './elevatorScene.css';

function Rabbit({ x, y, wet = false }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle cx="27" cy="36" r="6" fill="#fff7ed" />
    <ellipse cx="14" cy="35" rx="13" ry="12" fill={wet ? '#e5d9c8' : '#f7e9d8'} />
    <ellipse cx="5" cy="44" rx="7" ry="4" fill="#e2d1bd" />
    <ellipse cx="22" cy="44" rx="7" ry="4" fill="#e2d1bd" />
    <path d="M4 33q-7 6-2 12M25 33q7 6 2 12" fill="none" stroke="#d5bba8" strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="6" cy="10" rx="6" ry="18" transform="rotate(-10 6 10)" fill="#f7e9d8" />
    <ellipse cx="21" cy="10" rx="6" ry="18" transform="rotate(10 21 10)" fill="#f7e9d8" />
    <ellipse cx="6" cy="9" rx="3" ry="11" transform="rotate(-10 6 9)" fill="#f7adbb" />
    <ellipse cx="21" cy="9" rx="3" ry="11" transform="rotate(10 21 9)" fill="#f7adbb" />
    <circle cx="14" cy="27" r="13" fill={wet ? '#e5d9c8' : '#fff3e5'} />
    <circle cx="9" cy="25" r="2" fill="#493e52" /><circle cx="19" cy="25" r="2" fill="#493e52" />
    <path d="m12 30 2 2 2-2M14 32q-3 5-6 1M14 32q3 5 6 1" fill="none" stroke="#9b7883" strokeWidth="1.5" strokeLinecap="round" />
    {wet && <g fill="#70bcd9"><path d="M-5 12q-5 8 0 10 5-2 0-10ZM32 17q-5 8 0 10 5-2 0-10Z" /></g>}
  </g>;
}
Rabbit.propTypes = { x: PropTypes.number.isRequired, y: PropTypes.number.isRequired, wet: PropTypes.bool };

function ElevatorScene({ floor, target, maximum, side, phase, rabbitsLeft, wetRabbits, wetGroups = [], label, preview = false }) {
  const elevatorY = floorY(floor, maximum);
  const platformY = target === null ? 180 : floorY(target, maximum);
  const isDropping = phase === 'falling' || phase === 'timeupFalling';
  const doorsOpen = isDropping || phase === 'boarding' || phase === 'departing';
  const showPlatform = target !== null && (preview || ['playing', 'moving', 'boarding', 'departing'].includes(phase));
  const cabinCount = rabbitsLeft > 0 && phase !== 'departing'
    ? phase === 'timeupFalling' ? rabbitsLeft : Math.min(3, rabbitsLeft) : 0;
  const plankOffset = side === 'left' ? '-650px' : '650px';

  return <svg className={`chained-elevator${preview ? ' chained-elevator--preview' : ''}`} viewBox="0 0 800 360" role="img" aria-label={label}
    style={{ '--chained-move-ms': `${chainedTwoMoveMs}ms`, '--chained-board-ms': `${chainedTwoBoardMs}ms`, '--chained-exit-ms': `${chainedTwoExitMs}ms`, '--chained-fall-ms': `${chainedTwoFallMs}ms`, '--fall-distance': `${325 - elevatorY}px`, '--plank-offset': plankOffset }}>
    <defs>
      <linearGradient id="chained-sky" x2="0" y2="1"><stop stopColor="#dff4ff" /><stop offset="1" stopColor="#fff4da" /></linearGradient>
      <linearGradient id="chained-cabin" x2="1" y2="1"><stop stopColor="#eab6dd" /><stop offset="1" stopColor="#9b76bc" /></linearGradient>
    </defs>
    <rect width="800" height="360" rx="20" fill="url(#chained-sky)" />
    <g fill="#fff" opacity=".8"><ellipse cx="120" cy="44" rx="60" ry="17" /><ellipse cx="680" cy="65" rx="73" ry="18" /></g>
    <path d="M399 8v328" stroke="#a0adbf" strokeWidth="6" strokeDasharray="8 7" />
    <path d="M340 0v304M460 0v304" stroke="#8e93a8" strokeWidth="5" />
    <path d="M340 0h120M400 0v24" stroke="#705d7f" strokeWidth="8" />
    {showPlatform && <g key={`${side}-${target}`} transform={`translate(0 ${platformY})`}>
      <g className={preview ? '' : phase === 'departing' ? 'chained-elevator__plank--departing' : 'chained-elevator__plank--arriving'}>
        {side === 'left' ? <>
          <rect x="-300" y="0" width="638" height="17" rx="2" fill="#b97850" stroke="#82543e" strokeWidth="3" />
          <path d="M0 5h310M30 12h280" stroke="#e9b083" strokeWidth="2" opacity=".75" />
        </> : <>
          <rect x="462" y="0" width="638" height="17" rx="2" fill="#b97850" stroke="#82543e" strokeWidth="3" />
          <path d="M475 5h325M470 12h310" stroke="#e9b083" strokeWidth="2" opacity=".75" />
        </>}
        {phase === 'departing' && [0, 1, 2].map(index => <Rabbit key={index} x={side === 'left' ? 280 - index * 36 : 478 + index * 36} y={-45} />)}
      </g>
    </g>}
    <g className="chained-elevator__car" style={{ transform: `translateY(${elevatorY - 180}px)` }}>
      <path d="M354 28v77M446 28v77" stroke="#a3a2aa" strokeWidth="5" />
      <rect x="338" y="105" width="124" height="76" rx="13" fill="url(#chained-cabin)" stroke="#705285" strokeWidth="5" />
      <rect x="347" y="114" width="106" height="55" rx="8" fill="#fff5e0" stroke="#705285" strokeWidth="3" />
      {Array.from({ length: cabinCount }, (_, index) => {
        const fromX = 354 + (index % 3) * 36;
        const toX = side === 'left' ? 280 - (index % 3) * 36 : 478 + (index % 3) * 36;
        return <g key={index} className={phase === 'boarding' ? 'chained-elevator__rabbit--boarding' : isDropping ? 'chained-elevator__rabbit--falling' : ''}
          style={{ '--board-distance': `${toX - fromX}px`, animationDelay: `${index * (phase === 'timeupFalling' ? 30 : 90)}ms` }}>
          <Rabbit x={fromX} y={128} />
        </g>;
      })}
      <g className={`chained-elevator__door${doorsOpen ? ' chained-elevator__door--open-left' : ''}`}><rect x="349" y="115" width="52" height="53" rx="3" fill="#cfe2ee" opacity=".24" stroke="#7c739b" strokeWidth="2" /></g>
      <g className={`chained-elevator__door${doorsOpen ? ' chained-elevator__door--open-right' : ''}`}><rect x="401" y="115" width="50" height="53" rx="3" fill="#cfe2ee" opacity=".24" stroke="#7c739b" strokeWidth="2" /></g>
      <path d="M346 175h108" stroke="#705285" strokeWidth="5" strokeLinecap="round" />
      <circle cx="400" cy="92" r="16" fill="#fff3c1" stroke="#705285" strokeWidth="3" />
      <path d="m394 93 6-6 6 6-6 7Z" fill="#a17ac0" />
      {rabbitsLeft > 3 && <text x="442" y="125" textAnchor="middle" fontSize="12" fontWeight="800" fill="#614874">×{rabbitsLeft}</text>}
    </g>
    <path d="M10 321q70-16 140 0t140 0 140 0 140 0 140 0 90 0v39H10Z" fill="#6bc2e2" stroke="#4aa7d4" strokeWidth="4" />
    <path d="M15 337q80-12 160 0t160 0 160 0 160 0 130 0" fill="none" stroke="#c5edfa" strokeWidth="5" opacity=".8" />
    {wetGroups.map(group => <g key={group.id}>
      {Array.from({ length: group.count > 3 ? 3 : 1 }, (_, pulse) => <g key={pulse} className="chained-elevator__splash" style={{ animationDelay: `${570 + pulse * 260}ms` }}>
        <ellipse cx="400" cy="317" rx="33" ry="5" fill="#d5f3fc" />
        <path d="M370 309q-7-12-10-4m23-2q-3-18 2-18m14 14q0-20 5-23m11 27q7-17 12-10m8 16q9-12 15-3" fill="none" stroke="#e8faff" strokeWidth="7" strokeLinecap="round" />
        <g fill="#a8e4f6"><circle cx="365" cy="288" r="4" /><circle cx="390" cy="280" r="5" /><circle cx="416" cy="282" r="4" /><circle cx="438" cy="294" r="5" /></g>
      </g>)}
      <g className="chained-elevator__floating" style={{ '--float-distance': group.side === 'left' ? '-460px' : '460px', animationDelay: '650ms' }}>
        <g className="chained-elevator__floating-bob">
        {Array.from({ length: Math.min(group.count, 7) }, (_, index) => <Rabbit key={index} x={400 + (index - (Math.min(group.count, 7) - 1) / 2) * 32} y={276 + index % 2 * 4} wet />)}
        </g>
      </g>
    </g>)}
    {wetRabbits > 0 && <g>
      <circle cx="759" cy="326" r="19" fill="#fff6d8" stroke="#549ec6" strokeWidth="3" />
      <text x="759" y="333" textAnchor="middle" fontSize="18" fontWeight="800" fill="#435c81">{wetRabbits}</text>
    </g>}
  </svg>;
}

ElevatorScene.propTypes = {
  floor: PropTypes.number.isRequired, target: PropTypes.number,
  maximum: PropTypes.number.isRequired, side: PropTypes.oneOf(['left', 'right']).isRequired,
  phase: PropTypes.string.isRequired, rabbitsLeft: PropTypes.number.isRequired,
  wetRabbits: PropTypes.number.isRequired, label: PropTypes.string.isRequired,
  wetGroups: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.number.isRequired, count: PropTypes.number.isRequired, side: PropTypes.oneOf(['left', 'right']).isRequired })),
  preview: PropTypes.bool,
};

export default ElevatorScene;
