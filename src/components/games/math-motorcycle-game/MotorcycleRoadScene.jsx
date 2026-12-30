import PropTypes from 'prop-types';

function MotorcycleRoadScene({ problem, phase, approach, selectedSide, label }) {
  const hit = phase === 'crashing' || phase === 'lost';
  return <div
    className={`motorcycle-road motorcycle-road--${phase} motorcycle-road--${selectedSide ?? 'center'}`}
    role="img"
    aria-label={label}
    style={{
      '--fork-shift': `${approach * 5}%`,
      '--fork-scale': 1 + approach * .32,
      '--number-top': `${37 + approach * 16}%`,
      '--number-scale': 1 + approach * .25,
    }}
  >
    <svg className="motorcycle-road__landscape" viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="motorcycle-sky" x2="0" y2="1"><stop stopColor="#70c3f4" /><stop offset="1" stopColor="#e5f8ff" /></linearGradient>
        <linearGradient id="motorcycle-meadow" x2="0" y2="1"><stop stopColor="#9bdb7e" /><stop offset="1" stopColor="#49a85d" /></linearGradient>
      </defs>
      <rect width="900" height="440" fill="url(#motorcycle-sky)" />
      <path d="M560 71 Q592 34 632 65 Q665 36 702 69 Q722 64 741 79 H560Z M172 103 Q198 78 230 99 Q259 76 291 104Z" fill="#fff" opacity=".8" />
      <path d="M0 206 Q95 170 183 196 Q275 150 369 191 Q473 159 553 190 Q660 151 750 197 Q819 174 900 194 V440 H0Z" fill="#7bc777" />
      <path d="M0 239 Q111 198 220 225 Q324 193 434 222 Q559 190 651 225 Q787 192 900 222 V440 H0Z" fill="url(#motorcycle-meadow)" />
      <path d="M35 276 Q86 251 137 265 M770 277 Q822 246 875 263" fill="none" stroke="#6ab76b" strokeWidth="11" opacity=".55" />
      <path d="M52 204 Q87 192 112 211 M810 204 Q849 185 885 208" stroke="#32864e" strokeWidth="19" fill="none" strokeLinecap="round" />
    </svg>
    <span className="motorcycle-road__sun" aria-hidden="true" />
    <span className="motorcycle-road__tree motorcycle-road__tree--left" aria-hidden="true" />
    <span className="motorcycle-road__tree motorcycle-road__tree--right" aria-hidden="true" />

    <svg className="motorcycle-road__surface motorcycle-road__surface--straight" viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true">
      <path d="M280 440 350 165 H550 L620 440Z" fill="#e5d49c" />
      <path d="M297 440 363 171 H537 L603 440Z" fill="#596879" />
      <path d="M297 440 363 171 M603 440 537 171" fill="none" stroke="#f8eab9" strokeWidth="5" />
      <path d="M450 195 V440" fill="none" stroke="#fce499" strokeWidth="5" strokeDasharray="17 24" opacity=".75" />
    </svg>

    <svg className="motorcycle-road__surface motorcycle-road__surface--fork" viewBox="0 0 900 440" preserveAspectRatio="none" aria-hidden="true">
      <path d="M280 440 287 318 Q365 280 450 272 Q535 280 613 318 L620 440Z" fill="#e5d49c" />
      <path d="M287 320 C282 263 263 208 237 157 H427 C431 204 442 245 456 279Z M444 279 C458 245 469 204 473 157 H663 C637 208 618 263 613 320Z" fill="#e5d49c" />
      <path d="M297 440 304 311 Q372 285 450 280 Q528 285 596 311 L603 440Z" fill="#596879" />
      <path d="M304 311 C300 258 281 208 252 165 H414 C424 212 438 249 450 280Z M450 280 C462 249 476 212 486 165 H648 C619 208 600 258 596 311Z" fill="#596879" />
      <path d="M297 440 304 311 C300 258 281 208 252 165 M603 440 596 311 C600 258 619 208 648 165 M450 280 C438 249 424 212 414 165 M450 280 C462 249 476 212 486 165" fill="none" stroke="#f7e9b5" strokeWidth="5" strokeLinejoin="round" />
      <path d="M450 440 V311 M450 280 C412 251 355 220 333 165 M450 280 C488 251 545 220 567 165" fill="none" stroke="#ffe49b" strokeWidth="6" strokeDasharray="19 17" opacity=".82" />
      <path d="M418 171 Q428 238 450 273 Q472 238 482 171" fill="none" stroke="#4b9b57" strokeWidth="7" opacity=".7" />
    </svg>

    <div className="motorcycle-road__motion" aria-hidden="true">
      {[0, 1, 2, 3].map(index => <span className="motorcycle-road__stripe" key={index} style={{ '--motion-index': index }} />)}
      {[0, 1, 2].map(index => <span className="motorcycle-road__post motorcycle-road__post--left" key={`left-${index}`} style={{ '--motion-index': index }} />)}
      {[0, 1, 2].map(index => <span className="motorcycle-road__post motorcycle-road__post--right" key={`right-${index}`} style={{ '--motion-index': index }} />)}
    </div>

    {phase !== 'approaching' && phase !== 'setup' && <>
      <span className={`motorcycle-road__number motorcycle-road__number--left${hit && selectedSide === 'left' ? ' motorcycle-road__number--hit' : ''}`} aria-hidden="true">{problem.left}</span>
      <span className={`motorcycle-road__number motorcycle-road__number--right${hit && selectedSide === 'right' ? ' motorcycle-road__number--hit' : ''}`} aria-hidden="true">{problem.right}</span>
    </>}

    <div className="motorcycle-road__bike">
      <img src="/img/games/math-motorcycle/monkey-motorcycle.png" alt="" draggable="false" />
      <span className="motorcycle-road__wheel" aria-hidden="true" />
    </div>
    {hit && <span className={`motorcycle-road__impact motorcycle-road__impact--${selectedSide}`} aria-hidden="true">✴</span>}
  </div>;
}

MotorcycleRoadScene.propTypes = {
  problem: PropTypes.shape({ left: PropTypes.number, right: PropTypes.number }).isRequired,
  phase: PropTypes.string.isRequired,
  approach: PropTypes.number.isRequired,
  selectedSide: PropTypes.oneOf(['left', 'right']),
  label: PropTypes.string.isRequired,
};

export default MotorcycleRoadScene;
