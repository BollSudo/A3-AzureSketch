import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYBottomStrategy from "./AlignYBottomStrategy";

export default class AlignYBottomStrategyElliRect extends AlignYBottomStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const ellipseY = cm.bindProperty(shapeOne, "y");
        const ellipseRadiusY = cm.bindProperty(shapeOne, "radiusY");
        const rectangleY = cm.bindProperty(shapeTwo, "y");
        const rectangleHeight = cm.bindProperty(shapeTwo, "height");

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

        constraint.solvers = [alignRectYBottomSolver, alignElliYBottomSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseY.id, constraint.id);
        cm.link(ellipseRadiusY.id, constraint.id);
        cm.link(rectangleY.id, constraint.id);
        cm.link(rectangleHeight.id, constraint.id);
    }
}