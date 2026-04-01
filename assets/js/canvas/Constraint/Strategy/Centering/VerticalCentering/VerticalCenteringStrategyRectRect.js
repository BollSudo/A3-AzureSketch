import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import VerticalCenteringStrategy from "./VerticalCenteringStrategy";

export default class VerticalCenteringStrategyRectRect extends VerticalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const rectangleWidth1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const rectangleX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const rectangleWidth2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);

        // Define solvers
        const verticalCenteringX1Solver = new Solver("verticalCenteringX1Solver", [rectangleX2, rectangleWidth2, rectangleWidth1], [rectangleX1], () => {
            rectangleX1.setValue((rectangleX2.value + rectangleWidth2.value / 2) - rectangleWidth1.value / 2);
        });
        const verticalCenteringX2Solver = new Solver("verticalCenteringX2Solver", [rectangleX1, rectangleWidth1, rectangleWidth2], [rectangleX2], () => {
            rectangleX2.setValue((rectangleX1.value + rectangleWidth1.value / 2) - rectangleWidth2.value / 2);
        });

        // Define MFRs
        constraint.addMFR(rectangleX1, verticalCenteringX2Solver)
        constraint.addMFR(rectangleWidth1, verticalCenteringX2Solver)
        constraint.addMFR(rectangleX2, verticalCenteringX1Solver)
        constraint.addMFR(rectangleWidth2, verticalCenteringX1Solver)

        constraint.solvers = [verticalCenteringX2Solver, verticalCenteringX1Solver];
        cm.registerConstraint(constraint);
        cm.link(rectangleX1.id, constraint.id);
        cm.link(rectangleWidth1.id, constraint.id);
        cm.link(rectangleX2.id, constraint.id);
        cm.link(rectangleWidth2.id, constraint.id);
    }
}