import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyRectElli extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1   = cm.bindProperty(shapeOne, "width",   constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);

        const syncSolver = new Solver("equalWidthRESolver", [width1], [radiusX2], () => {
            radiusX2.setValue(width1.value / 2);
        });

        constraint.solvers = [syncSolver];
        cm.registerConstraint(constraint);
        cm.link(width1.id,   constraint.id);
        cm.link(radiusX2.id, constraint.id);
    }
}
