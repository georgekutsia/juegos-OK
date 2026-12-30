import PropTypes from 'prop-types';
import TwoNumberGameComponent from '../combine-two-game/TwoNumberGameComponent';

function SubtractTwoGameComponent({ returnToScreen, initialLevel, initialOperationSteps }) {
  return <TwoNumberGameComponent variant="subtractTwo" returnToScreen={returnToScreen} initialLevel={initialLevel} initialOperationSteps={initialOperationSteps} />;
}
SubtractTwoGameComponent.propTypes = { returnToScreen: PropTypes.func.isRequired, initialLevel: PropTypes.string, initialOperationSteps: PropTypes.number };
export default SubtractTwoGameComponent;
