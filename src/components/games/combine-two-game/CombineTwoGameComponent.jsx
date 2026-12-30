import PropTypes from 'prop-types';
import TwoNumberGameComponent from './TwoNumberGameComponent';

function CombineTwoGameComponent({ returnToScreen, initialLevel, initialOperationSteps }) {
  return <TwoNumberGameComponent returnToScreen={returnToScreen} initialLevel={initialLevel} initialOperationSteps={initialOperationSteps} />;
}
CombineTwoGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string, initialOperationSteps: PropTypes.number };
export default CombineTwoGameComponent;
