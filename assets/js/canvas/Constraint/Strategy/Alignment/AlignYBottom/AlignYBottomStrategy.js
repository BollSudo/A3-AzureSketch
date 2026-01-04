import AbstractConstraintStrategy from "../../AbstractConstraintStrategy.js";
import Constraint from "../../../Constraint.js";
import ConstraintType from "../../../Enums/ConstraintType";
import ConstraintGroup from "../../../Enums/ConstraintGroup";
import TriggerType from "../../../Enums/TriggerType";
import canvasState from "../../../../Canvas/CanvasState";
import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";

export default class AlignYBottomStrategy extends AbstractConstraintStrategy {
    create(shapeOne, shapeTwo) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_Y_BOTTOM;
        const shapeOneId = shapeOne.id();
        const shapeTwoId = shapeTwo.id();

        return new Constraint({
            id: `${shapeOneId}_${type}_${shapeTwoId}`,
            type: type,
            group: ConstraintGroup.ALIGNEMENT,
            priority: 0,
            shapeIds: [shapeOneId, shapeTwoId],
            solvers: [],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END]
        });
    }
}

