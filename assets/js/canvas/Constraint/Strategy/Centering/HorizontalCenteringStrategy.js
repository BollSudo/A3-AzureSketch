import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";

export default class HorizontalCenteringStrategy extends AbstractConstraintStrategy {
    create(shapeOne, shapeTwo) {
        const type = ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING;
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
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const h1 = cm.bindProperty(shapeOne, "height", constraint.triggers);

        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const h2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        // Define solvers
        const horizontalCenteringSolver = new Solver([y1, h1, h2], [y2], () => {
            y2.setValue((y1.value + h1.value / 2) - h2.value / 2);
        });

        constraint.solvers = [horizontalCenteringSolver];
        cm.registerConstraint(constraint);
        cm.link(y1.id, constraint.id);
        cm.link(h1.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(h2.id, constraint.id);
    }
}
