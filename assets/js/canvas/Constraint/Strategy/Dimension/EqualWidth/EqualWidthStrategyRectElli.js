import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyRectElli extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1   = cm.bindProperty(shapeOne, "width",   constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);

        const syncWidthSolver = new Solver("equalWidth1RESolver", [radiusX2], [width1], () => {
            width1.setValue(radiusX2.value * 2);
        });
        const syncRadiusSolver = new Solver("equalWidth2RESolver", [width1], [radiusX2], () => {
            radiusX2.setValue(width1.value / 2);
        });

        // Define MFR
        constraint.addMFR(width1, syncRadiusSolver);
        constraint.addMFR(radiusX2, syncWidthSolver);

        constraint.solvers = [syncWidthSolver, syncRadiusSolver];
        cm.registerConstraint(constraint);
        cm.link(width1.id,   constraint.id);
        cm.link(radiusX2.id, constraint.id);
    }
}
