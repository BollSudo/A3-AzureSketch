import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYTopStrategy from "./AlignYTopStrategy";

export default class AlignYTopStrategyElliRect extends AlignYTopStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const ellipseY = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const ellipseRadiusY = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const rectangleY = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        
        // Define solvers
        const alignRectYTopSolver = new Solver("alignRectYTopSolver", [ellipseY, ellipseRadiusY], [rectangleY], () => {
            rectangleY.setValue(ellipseY.value - ellipseRadiusY.value);
        });

        const alignElliYTopSolver = new Solver("alignElliYTopSolver", [rectangleY, ellipseRadiusY], [ellipseY], () => {
            ellipseY.setValue(rectangleY.value + ellipseRadiusY.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseY, alignRectYTopSolver)
        constraint.addMFR(ellipseRadiusY, alignRectYTopSolver)
        constraint.addMFR(rectangleY, alignElliYTopSolver)

        constraint.solvers = [alignRectYTopSolver, alignElliYTopSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseY.id, constraint.id);
        cm.link(ellipseRadiusY.id, constraint.id);
        cm.link(rectangleY.id, constraint.id);
    }
}