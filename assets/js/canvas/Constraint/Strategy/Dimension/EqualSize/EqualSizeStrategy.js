import Constraint from "../../../Constraint.js";
import ConstraintType from "../../../Enums/ConstraintType";
import ConstraintGroup from "../../../Enums/ConstraintGroup";
import TriggerType from "../../../Enums/TriggerType";
import AbstractTwoShapesConstraintStartegy from "../../AbstractTwoShapesConstraintStartegy";

export default class EqualSizeStrategy extends AbstractTwoShapesConstraintStartegy {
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