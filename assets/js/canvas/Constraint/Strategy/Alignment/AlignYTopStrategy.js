import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import canvasState from "../../../Canvas/CanvasState";
import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";

export default class AlignYTopStrategy extends AbstractConstraintStrategy {
    create(shapeOne, shapeTwo) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP;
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

    bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Define solvers
        const alignYTopSolver = new Solver([y1], [y2], () => {y2.setValue(y1.value);});
        const alignYTopSolverUsingBox = new Solver([y1], [y2],
            () => {y2.setValue(y2.value + getDeltaYBoundingBox(shapeOne, shapeTwo));
        });

        constraint.solvers = [alignYTopSolver, alignYTopSolverUsingBox];
        cm.registerConstraint(constraint);
        cm.link(y1.id, constraint.id);
        cm.link(y2.id, constraint.id);
    }
}

const getDeltaYBoundingBox = (shapeOne, shapeTwo) => {
    const sourceBox = canvasState.getTransformedBoundingBox(shapeOne);
    const targetBox = canvasState.getTransformedBoundingBox(shapeTwo);
    return sourceBox.y - targetBox.y;
};
