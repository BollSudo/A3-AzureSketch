import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import HorizontalCenteringStrategy from "./HorizontalCenteringStrategy";

export default class HorizontalCenteringStrategyRectElli extends HorizontalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleY = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rectangleHeight = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const ellipseY = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Define solvers
        const horizontalCenteringRectYSolver = new Solver("horizontalCenteringRectYSolver", [ellipseY, rectangleHeight], [rectangleY], () => {
            rectangleY.setValue(ellipseY.value - rectangleHeight.value / 2);
        });
        const horizontalCenteringElliYSolver = new Solver("horizontalCenteringElliYSolver", [rectangleY, rectangleHeight], [ellipseY], () => {
            ellipseY.setValue(rectangleY.value + rectangleHeight.value / 2);
        });

        // Define MFRs
        constraint.addMFR(ellipseY, horizontalCenteringRectYSolver)
        constraint.addMFR(rectangleY, horizontalCenteringElliYSolver)
        constraint.addMFR(rectangleHeight, horizontalCenteringElliYSolver)

        constraint.solvers = [horizontalCenteringElliYSolver, horizontalCenteringRectYSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY.id, constraint.id);
        cm.link(rectangleHeight.id, constraint.id);
        cm.link(ellipseY.id, constraint.id);
    }
}