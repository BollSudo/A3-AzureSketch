import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYBottomStrategy from "./AlignYBottomStrategy";

export default class AlignYBottomStrategyRectElli extends AlignYBottomStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const rectangleY = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rectangleHeight = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const ellipseY = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const ellipseRadiusY = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        // Define solvers
        const alignRectYBottomSolver = new Solver("alignRectYBottomSolver", [ellipseY, ellipseRadiusY, rectangleHeight], [rectangleY], () => {
            rectangleY.setValue(ellipseY.value + ellipseRadiusY.value - rectangleHeight.value);
        });

        const alignElliYBottomSolver = new Solver("alignElliYBottomSolver", [rectangleY, rectangleHeight, ellipseRadiusY], [ellipseY], () => {
            ellipseY.setValue(rectangleY.value + rectangleHeight.value - ellipseRadiusY.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseY, alignRectYBottomSolver)
        constraint.addMFR(ellipseRadiusY, alignRectYBottomSolver)
        constraint.addMFR(rectangleY, alignElliYBottomSolver)
        constraint.addMFR(rectangleHeight, alignElliYBottomSolver)

        constraint.solvers = [alignElliYBottomSolver, alignRectYBottomSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY.id, constraint.id);
        cm.link(rectangleHeight.id, constraint.id);
        cm.link(ellipseY.id, constraint.id);
        cm.link(ellipseRadiusY.id, constraint.id);
    }
}