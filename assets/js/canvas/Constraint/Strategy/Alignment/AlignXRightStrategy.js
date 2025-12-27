import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import canvasState from "../../../Canvas/CanvasState";
import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";

export default class AlignXRightStrategy extends AbstractConstraintStrategy {
    create(shapeOne, shapeTwo) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_X_RIGHT;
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
        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const width1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const width2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);

        // Define solvers
        const alignXRightSolverUsingBox = new Solver([x1, width1, width2], [x2],
            () => {x2.setValue(x2.value + getDeltaXBoundingBox(shapeOne, shapeTwo));});

        const alignXRightSolver = new Solver([x1, width1, width2], [x2],
            () => {x2.setValue(x1.value + width1.value - width2.value);});

        constraint.solvers = [alignXRightSolverUsingBox, alignXRightSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(width1.id, constraint.id);
        cm.link(width2.id, constraint.id);
    }
}

const getDeltaXBoundingBox = (shapeOne, shapeTwo) => {
    const sourceBox = canvasState.getTransformedBoundingBox(shapeOne);
    const targetBox = canvasState.getTransformedBoundingBox(shapeTwo);
    const sourceRightEdge = sourceBox.x + sourceBox.width;
    const targetRightEdge = targetBox.x + targetBox.width;
    return sourceRightEdge - targetRightEdge;
}
