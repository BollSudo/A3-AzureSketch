import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyElliRect extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const width2   = cm.bindProperty(shapeTwo, "width",   []);

        const syncSolver = new Solver("equalWidthERSolver", [radiusX1], [width2], () => {
            width2.setValue(radiusX1.value * 2);
        });

        constraint.solvers = [syncSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(width2.id,   constraint.id);
    }
}