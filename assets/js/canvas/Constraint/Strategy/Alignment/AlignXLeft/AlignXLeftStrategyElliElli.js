import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXLeftStrategy from "./AlignXLeftStrategy";

export default class AlignXLeftStrategyElliElli extends AlignXLeftStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseRadiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const ellipseX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const ellipseRadiusX2 = cm.bindProperty(shapeTwo, "radiusX", constraint.triggers);

        // Define solvers
        const alignX1LeftSolver = new Solver("alignX1LeftSolver", [ellipseX2, ellipseRadiusX2, ellipseRadiusX1], [ellipseX1], () => {
            ellipseX1.setValue(ellipseX2.value - ellipseRadiusX2.value + ellipseRadiusX1.value);
        });
        const alignX2LeftSolver = new Solver("alignX2LeftSolver", [ellipseX1, ellipseRadiusX1, ellipseRadiusX2], [ellipseX2], () => {
            ellipseX2.setValue(ellipseX1.value - ellipseRadiusX1.value + ellipseRadiusX2.value);
        });

        // Define MFR
        constraint.addMFR(ellipseX1, alignX2LeftSolver);
        constraint.addMFR(ellipseRadiusX1, alignX2LeftSolver);
        constraint.addMFR(ellipseX2, alignX1LeftSolver);
        constraint.addMFR(ellipseRadiusX2, alignX1LeftSolver);

        constraint.solvers = [alignX2LeftSolver, alignX1LeftSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseX1.id, constraint.id);
        cm.link(ellipseRadiusX1.id, constraint.id);
        cm.link(ellipseX2.id, constraint.id);
        cm.link(ellipseRadiusX2.id, constraint.id);
    }
}