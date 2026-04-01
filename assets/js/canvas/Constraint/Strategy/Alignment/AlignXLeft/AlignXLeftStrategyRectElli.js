import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXLeftStrategy from "./AlignXLeftStrategy";

export default class AlignXLeftStrategyRectElli extends AlignXLeftStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Rectangle, shapeTwo = Ellipse
        const rectangleX = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseX = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const ellipseRadiusX = cm.bindProperty(shapeTwo, "radiusX", constraint.triggers);

        // Define solvers
        const alignRectXLeftSolver = new Solver("alignRectXLeftSolver", [ellipseX, ellipseRadiusX], [rectangleX], () => {
            rectangleX.setValue(ellipseX.value - ellipseRadiusX.value);
        });

        const alignElliXLeftSolver = new Solver("alignElliXLeftSolver", [rectangleX, ellipseRadiusX], [ellipseX], () => {
            ellipseX.setValue(rectangleX.value + ellipseRadiusX.value);
        });

        // Define MFR
        constraint.addMFR(ellipseX, alignRectXLeftSolver);
        constraint.addMFR(ellipseRadiusX, alignRectXLeftSolver);
        constraint.addMFR(rectangleX, alignElliXLeftSolver);

        constraint.solvers = [alignElliXLeftSolver, alignRectXLeftSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleX.id, constraint.id);
        cm.link(ellipseX.id, constraint.id);
        cm.link(ellipseRadiusX.id, constraint.id);
    }
}