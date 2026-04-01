import Constraint from "../../../Constraint.js";
import ConstraintType from "../../../Enums/ConstraintType";
import TriggerType from "../../../Enums/TriggerType";
import AbstractTwoShapesConstraintStrategy from "../../AbstractTwoShapesConstraintStrategy";

export default class EqualSizeStrategy extends AbstractTwoShapesConstraintStrategy {
    _create(shapeOne, shapeTwo) {
        const type = ConstraintType.DIMENSION.constraints.EQUAL_SIZE;
        return new Constraint({
            id: `${shapeOne.id()}_${type}_${shapeTwo.id()}`,
            type,
            group: null,
            priority: 0,
            shapeIds: [shapeOne.id(), shapeTwo.id()],
            solvers: [],
            triggers: [TriggerType.TRANSFORM_END]
        });
    }
}