import { useContext } from 'react';
import PropTypes from 'prop-types';
import { Context } from '../../../shared/context';
import { additionMaximumOptions } from '../../../data/addSubtractGameData';

function MathMaximumSelector({ maximum, onChange, labelKey, options = additionMaximumOptions }) {
  const { t } = useContext(Context);

  return <fieldset className="math-maximum-selector">
    <legend>{t(labelKey)}</legend>
    <div className="combine-two-game__time-options math-maximum-selector__options">
      {options.map(option => <button key={option} type="button" aria-pressed={maximum === option} onClick={() => onChange(option)}>{option}</button>)}
    </div>
  </fieldset>;
}

MathMaximumSelector.propTypes = {
  maximum: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  labelKey: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(PropTypes.number),
};

export default MathMaximumSelector;
