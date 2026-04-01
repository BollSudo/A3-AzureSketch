import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import HorizontalCenteringStrategy from "./HorizontalCenteringStrategy";

export default class HorizontalCenteringStrategyRectRect extends HorizontalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rectangleHeight1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const rectangleY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const rectangleHeight2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        // Define solvers
        const horizontalCenteringY1Solver = new Solver("horizontalCenteringY1Solver", [rectangleY2, rectangleHeight2, rectangleHeight1], [rectangleY1], () => {
            rectangleY1.setValue((rectangleY2.value + rectangleHeight2.value / 2) - rectangleHeight1.value / 2);
        });
        const horizontalCenteringY2Solver = new Solver("horizontalCenteringY2Solver", [rectangleY1, rectangleHeight1, rectangleHeight2], [rectangleY2], () => {
            rectangleY2.setValue((rectangleY1.value + rectangleHeight1.value / 2) - rectangleHeight2.value / 2);
        });

        // Define MFRs
        constraint.addMFR(rectangleY1, horizontalCenteringY2Solver)
        constraint.addMFR(rectangleHeight1, horizontalCenteringY2Solver)
        constraint.addMFR(rectangleY2, horizontalCenteringY1Solver)
        constraint.addMFR(rectangleHeight2, horizontalCenteringY1Solver)

        constraint.solvers = [horizontalCenteringY2Solver, horizontalCenteringY1Solver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY1.id, constraint.id);
        cm.link(rectangleHeight1.id, constraint.id);
        cm.link(rectangleY2.id, constraint.id);
        cm.link(rectangleHeight2.id, constraint.id);
    }
}