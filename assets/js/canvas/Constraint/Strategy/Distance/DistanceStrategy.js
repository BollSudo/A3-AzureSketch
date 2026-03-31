import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import AbstractTwoShapesConstraintStartegy from "../AbstractTwoShapesConstraintStartegy";

export default class DistanceStrategy extends AbstractTwoShapesConstraintStartegy {
    _create(shapeOne, shapeTwo) {
        const type = ConstraintType.DISTANCE.constraints.DISTANCE;
        const shapeOneId = shapeOne.id();
        const shapeTwoId = shapeTwo.id();

        return new Constraint({
            id: `${shapeOneId}_${type}_${shapeTwoId}`,
            type: type,
            group: ConstraintGroup.DISTANCE,
            priority: 0,
            shapeIds: [shapeOneId, shapeTwoId],
            solvers: [],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END]
        });
    }
}