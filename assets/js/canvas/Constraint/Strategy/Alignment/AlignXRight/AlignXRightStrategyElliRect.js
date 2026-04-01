import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXRightStrategy from "./AlignXRightStrategy";

export default class AlignXRightStrategyElliRect extends AlignXRightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const ellipseX = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseRadiusX = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const rectangleX = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const rectangleWidth = cm.bindProperty(shapeTwo, "width", constraint.triggers);

        // Define solvers
        const alignRectXRightSolver = new Solver("alignRectXRightSolver", [ellipseX, ellipseRadiusX, rectangleWidth], [rectangleX], () => {
            rectangleX.setValue(ellipseX.value + ellipseRadiusX.value - rectangleWidth.value);
        });

        const alignElliXRightSolver = new Solver("alignElliXRightSolver", [rectangleX, rectangleWidth, ellipseRadiusX], [ellipseX], () => {
            ellipseX.setValue(rectangleX.value + rectangleWidth.value - ellipseRadiusX.value);
        });

        // Define MFR
        constraint.addMFR(ellipseX, alignRectXRightSolver)
        constraint.addMFR(ellipseRadiusX, alignRectXRightSolver)
        constraint.addMFR(rectangleX, alignElliXRightSolver)
        constraint.addMFR(rectangleWidth, alignElliXRightSolver)

        constraint.solvers = [alignRectXRightSolver, alignElliXRightSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseX.id, constraint.id);
        cm.link(ellipseRadiusX.id, constraint.id);
        cm.link(rectangleX.id, constraint.id);
        cm.link(rectangleWidth.id, constraint.id);
    }
}