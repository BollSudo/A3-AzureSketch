import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import VerticalCenteringStrategy from "./VerticalCenteringStrategy";

export default class VerticalCenteringStrategyRectElli extends VerticalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleX = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const rectangleWidth = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const ellipseX = cm.bindProperty(shapeTwo, "x", constraint.triggers);

        // Define solvers
        const verticalCenteringRectYSolver = new Solver("verticalCenteringRectYSolver", [ellipseX, rectangleWidth], [rectangleX], () => {
            rectangleX.setValue(ellipseX.value - rectangleWidth.value / 2);
        });
        const verticalCenteringElliYSolver = new Solver("verticalCenteringElliYSolver", [rectangleX, rectangleWidth], [ellipseX], () => {
            ellipseX.setValue(rectangleX.value + rectangleWidth.value / 2);
        });

        // Define MFRs
        constraint.addMFR(ellipseX, verticalCenteringRectYSolver)
        constraint.addMFR(rectangleX, verticalCenteringElliYSolver)
        constraint.addMFR(rectangleWidth, verticalCenteringElliYSolver)

        constraint.solvers = [verticalCenteringElliYSolver, verticalCenteringRectYSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleX.id, constraint.id);
        cm.link(rectangleWidth.id, constraint.id);
        cm.link(ellipseX.id, constraint.id);
    }
}