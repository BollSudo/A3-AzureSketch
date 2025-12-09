import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../Enums/ConstraintType";
import ConstraintGroup from "../../Enums/ConstraintGroup";
import TriggerType from "../../Enums/TriggerType";
import canvasState from "../../../Canvas/CanvasState";
import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";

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

    bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const height2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        // Define solvers
        const alignYBottomSolverUsingBox = new Solver([y1, height1, height2], [y2],
            () => {y2.setValue(y2.value + getDeltaYBoundingBox(shapeOne, shapeTwo));});

        const alignYBottomSolver = new Solver([y1, height1, height2], [y2],
            () => {y2.setValue(y1.value + height1.value - height2.value);});

        constraint.solvers = [alignYBottomSolverUsingBox, alignYBottomSolver];
        cm.registerConstraint(constraint);
        cm.link(y1.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(height1.id, constraint.id);
        cm.link(height2.id, constraint.id);
    }
}

const getDeltaYBoundingBox = (shapeOne, shapeTwo) => {
    const sourceBox = canvasState.getTransformedBoundingBox(shapeOne);
    const targetBox = canvasState.getTransformedBoundingBox(shapeTwo);
    const sourceBottomEdge = sourceBox.y + sourceBox.height;
    const targetBottomEdge = targetBox.y + targetBox.height;
    return sourceBottomEdge - targetBottomEdge;
};

