import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXLeftStrategy from "./AlignXLeftStrategy";

export default class AlignXLeftStrategyRectRect extends AlignXLeftStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const rectangleX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);

        // Define solvers
        const alignX1LeftSolver = new Solver("alignX1LeftSolver",[rectangleX2], [rectangleX1], () => {rectangleX1.setValue(rectangleX2.value);});
        const alignX2LeftSolver = new Solver("alignX2LeftSolver",[rectangleX1], [rectangleX2], () => {rectangleX2.setValue(rectangleX1.value);});

        // Define MFR
        constraint.addMFR(rectangleX1, alignX2LeftSolver);
        constraint.addMFR(rectangleX2, alignX1LeftSolver);

        constraint.solvers = [alignX2LeftSolver, alignX1LeftSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleX1.id, constraint.id);
        cm.link(rectangleX2.id, constraint.id);
    }
}