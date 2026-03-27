import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYBottomStrategy from "./AlignYBottomStrategy";

export default class AlignYBottomStrategyRectRect extends AlignYBottomStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rectangleHeight1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const rectangleY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const rectangleHeight2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        // Define solvers
        const alignY1BottomSolver = new Solver("alignY1BottomSolver", [rectangleY2, rectangleHeight2, rectangleHeight1], [rectangleY1], () => {
            rectangleY1.setValue(rectangleY2.value + rectangleHeight2.value - rectangleHeight1.value);
        });

        const alignY2BottomSolver = new Solver("alignY2BottomSolver", [rectangleY1, rectangleHeight1, rectangleHeight2], [rectangleY2], () => {
            rectangleY2.setValue(rectangleY1.value + rectangleHeight1.value - rectangleHeight2.value);
        });

        // Define MFRs
        constraint.addMFR(rectangleY1, alignY2BottomSolver)
        constraint.addMFR(rectangleHeight1, alignY2BottomSolver)
        constraint.addMFR(rectangleY2, alignY1BottomSolver)
        constraint.addMFR(rectangleHeight2, alignY1BottomSolver)

        constraint.solvers = [alignY2BottomSolver, alignY1BottomSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY1.id, constraint.id);
        cm.link(rectangleHeight1.id, constraint.id);
        cm.link(rectangleY2.id, constraint.id);
        cm.link(rectangleHeight2.id, constraint.id);
    }
}