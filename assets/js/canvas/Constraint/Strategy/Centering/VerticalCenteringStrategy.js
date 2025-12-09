import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import canvasState from "../../../Canvas/CanvasState";
import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";

export default class VerticalCenteringStrategy extends AbstractConstraintStrategy {
    create(shapeOne, shapeTwo) {
        const type = ConstraintType.CENTERING.constraints.VERTICAL_CENTERING;
        const shapeOneId = shapeOne.id();
        const shapeTwoId = shapeTwo.id();

        return new Constraint({
            id: `${shapeOneId}_${type}_${shapeTwoId}`,
            type: type,
            group: ConstraintGroup.CENTERING,
            priority: 0,
            shapeIds: [shapeOneId, shapeTwoId],
            solvers: [],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END]
        });
    }

    bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const w1 = cm.bindProperty(shapeOne, "width", constraint.triggers);

        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const w2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);

        // Define solvers
        const verticalCenteringSolver = new Solver([x1, w1, w2], [x2], () => {
            x2.setValue((x1.value + w1.value / 2) - w2.value / 2);
        });

        constraint.solvers = [verticalCenteringSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(w1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(w2.id, constraint.id);
    }
}
