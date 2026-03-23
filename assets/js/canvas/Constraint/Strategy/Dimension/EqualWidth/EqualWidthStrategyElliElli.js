import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyElliElli extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);

        const syncRadiusXSolver = new Solver("equalWidthEESolver", [radiusX1], [radiusX2], () => {
            radiusX2.setValue(radiusX1.value);
        });

        constraint.solvers = [syncRadiusXSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(radiusX2.id, constraint.id);
    }
}
