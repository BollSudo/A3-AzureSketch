import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXLeftStrategy from "./AlignXLeftStrategy";

export default class AlignXLeftStrategyElliRect extends AlignXLeftStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // shapeOne = Ellipse, shapeTwo = Rectangle
        const ellipseX = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseRadiusX = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const rectangleX = cm.bindProperty(shapeTwo, "x", constraint.triggers);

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

        constraint.solvers = [alignRectXLeftSolver, alignElliXLeftSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseX.id, constraint.id);
        cm.link(ellipseRadiusX.id, constraint.id);
        cm.link(rectangleX.id, constraint.id);
    }
}