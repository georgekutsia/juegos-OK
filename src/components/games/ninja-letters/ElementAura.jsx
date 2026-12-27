import PropTypes from 'prop-types';

// Coordinates follow the square portrait. Effects sit behind the Pokémon.
export default function ElementAura({ partner }) {
  return <svg className="ninja-aura" viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="ninja-ember" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stopColor="#ff4824"/><stop offset=".55" stopColor="#ff9e27"/><stop offset="1" stopColor="#fff395"/>
      </linearGradient>
    </defs>
    {partner === 'pikachu' && <g strokeLinejoin="round">
      {['8,62 18,48 12,50 23,31', '61,20 73,8 70,17 83,12', '77,73 91,59 86,61 96,39', '22,82 12,88 16,80 7,82'].map(points =>
        <g key={points}><polyline points={points} stroke="#d28b0e" strokeWidth="4"/><polyline points={points} stroke="#fff68a" strokeWidth="2"/></g>)}
    </g>}
    {partner === 'charmander' && <g fill="url(#ninja-ember)" stroke="#e76629" strokeWidth=".8">
      {[[-2,7,.84],[8,27,.7],[57,12,.88],[74,36,.57]].map(([x,y,k]) =>
        <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M18 84C2 73 8 64 10 51Q14 59 16 61Q12 42 26 28Q22 46 30 54Q39 67 26 82Q26 71 21 65Q21 77 18 84Z"/>)}
    </g>}
    {partner === 'frogadier' && <g strokeLinecap="round">
      <path d="M8 62Q-2 43 38 25M64 18Q81 15 88 20M91 48Q102 69 53 81M40 83Q22 87 13 83" stroke="#32b3de" strokeWidth="3"/>
      <path d="M5 57Q8 40 33 32M65 80Q83 73 90 65" stroke="#efffff" strokeWidth="2"/>
      <path d="m15 30 1-5 2 5 5 2-5 1-2 5-1-5-4-1zm66 7 2-5 1 5 5 1-5 2-1 4-2-4-4-2z" fill="#fff"/>
      <g fill="#68d9ed"><circle cx="11" cy="68" r="2"/><circle cx="89" cy="27" r="2.2"/><circle cx="46" cy="18" r="1.6"/></g>
    </g>}
  </svg>;
}
ElementAura.propTypes = { partner: PropTypes.string.isRequired };
