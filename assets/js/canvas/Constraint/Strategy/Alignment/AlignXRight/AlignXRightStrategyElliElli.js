import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignXRightStrategy from "./AlignXRightStrategy";

export default class AlignXRightStrategyElliElli extends AlignXRightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseRadiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const ellipseX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const ellipseRadiusX2 = cm.bindProperty(shapeTwo, "radiusX", constraint.triggers);

        // Define solvers
        const alignX1RightSolver = new Solver("alignX1RightSolver", [ellipseX2, ellipseRadiusX2, ellipseRadiusX1], [ellipseX1], () => {
            ellipseX1.setValue(ellipseX2.value + ellipseRadiusX2.value - ellipseRadiusX1.value);
        });
        const alignX2RightSolver = new Solver("alignX2RightSolver", [ellipseX1, ellipseRadiusX1, ellipseRadiusX2], [ellipseX2], () => {
            ellipseX2.setValue(ellipseX1.value + ellipseRadiusX1.value - ellipseRadiusX2.value);
        });

        // Define MFR
        constraint.addMFR(ellipseX1, alignX2RightSolver)
        constraint.addMFR(ellipseRadiusX1, alignX2RightSolver)
        constraint.addMFR(ellipseX2, alignX1RightSolver)
        constraint.addMFR(ellipseRadiusX2, alignX1RightSolver)

        constraint.solvers = [alignX2RightSolver, alignX1RightSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseX1.id, constraint.id);
        cm.link(ellipseRadiusX1.id, constraint.id);
        cm.link(ellipseX2.id, constraint.id);
        cm.link(ellipseRadiusX2.id, constraint.id);
    }
}