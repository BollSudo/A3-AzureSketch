import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXRightStrategy from "./AlignXRightStrategy";

export default class AlignXRightStrategyRectRect extends AlignXRightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const rectangleWidth1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const rectangleX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const rectangleWidth2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);

        // Define solvers
        const alignX1RightSolver = new Solver("alignX1RightSolver", [rectangleX2, rectangleWidth2, rectangleWidth1], [rectangleX1], () => {
            rectangleX1.setValue(rectangleX2.value + rectangleWidth2.value - rectangleWidth1.value);
        });
        const alignX2RightSolver = new Solver("alignX2RightSolver", [rectangleX1, rectangleWidth1, rectangleWidth2], [rectangleX2], () => {
            rectangleX2.setValue(rectangleX1.value + rectangleWidth1.value - rectangleWidth2.value);
        });

        // Define MFR
        constraint.addMFR(rectangleX1, alignX2RightSolver)
        constraint.addMFR(rectangleWidth1, alignX2RightSolver)
        constraint.addMFR(rectangleX2, alignX1RightSolver)
        constraint.addMFR(rectangleWidth2, alignX1RightSolver)

        constraint.solvers = [alignX2RightSolver, alignX1RightSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleX1.id, constraint.id);
        cm.link(rectangleWidth1.id, constraint.id);
        cm.link(rectangleX2.id, constraint.id);
        cm.link(rectangleWidth2.id, constraint.id);
    }
}