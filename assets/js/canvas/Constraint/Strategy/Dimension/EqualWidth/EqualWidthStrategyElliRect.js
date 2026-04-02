import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyElliRect extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const width2   = cm.bindProperty(shapeTwo, "width",   []);

        const syncWidthSolver = new Solver("equalWidth2ERSolver", [radiusX1], [width2], () => {
            width2.setValue(radiusX1.value * 2);
        });
        const syncRadiusSolver = new Solver("equalWidth1ERSolver", [width2], [radiusX1], () => {
            radiusX1.setValue(width2.value / 2);
        });

        // Define MFR
        constraint.addMFR(width2, syncRadiusSolver);
        constraint.addMFR(radiusX1, syncWidthSolver);

        constraint.solvers = [syncWidthSolver, syncRadiusSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(width2.id,   constraint.id);
    }
}