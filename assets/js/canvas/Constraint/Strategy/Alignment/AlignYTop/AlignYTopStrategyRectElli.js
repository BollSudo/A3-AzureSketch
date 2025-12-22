import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYTopStrategy from "./AlignYTopStrategy";

export default class AlignYTopStrategyRectElli extends AlignYTopStrategy {
    bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const rectangleY = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const ellipseY = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const ellipseRadiusY = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        // Define solvers
        const alignRectYTopSolver = new Solver([ellipseY, ellipseRadiusY], [rectangleY], () => {
            rectangleY.setValue(ellipseY.value - ellipseRadiusY.value);
        });

        const alignElliYTopSolver = new Solver([rectangleY, ellipseRadiusY], [ellipseY], () => {
            ellipseY.setValue(rectangleY.value + ellipseRadiusY.value);
        });

        constraint.solvers = [alignRectYTopSolver, alignElliYTopSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY.id, constraint.id);
        cm.link(ellipseY.id, constraint.id);
        cm.link(ellipseRadiusY.id, constraint.id);
    }
}