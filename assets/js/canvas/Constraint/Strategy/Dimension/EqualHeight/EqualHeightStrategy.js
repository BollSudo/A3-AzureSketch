import Constraint from "../../../Constraint.js";
import ConstraintType from "../../../Enums/ConstraintType";
import ConstraintGroup from "../../../Enums/ConstraintGroup";
import TriggerType from "../../../Enums/TriggerType";
import AbstractTwoShapesConstraintStrategy from "../../AbstractTwoShapesConstraintStrategy";

export default class EqualHeightStrategy extends AbstractTwoShapesConstraintStrategy {
    _create(shapeOne, shapeTwo) {
        const type = ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT;
        const shapeOneId = shapeOne.id();
        const shapeTwoId = shapeTwo.id();

        return new Constraint({
            id: `${shapeOneId}_${type}_${shapeTwoId}`,
            type,
            group: ConstraintGroup.DIMENSION,
            priority: 0,
            shapeIds: [shapeOneId, shapeTwoId],
            solvers: [],
            triggers: [TriggerType.TRANSFORM_END]
        });
    }
}