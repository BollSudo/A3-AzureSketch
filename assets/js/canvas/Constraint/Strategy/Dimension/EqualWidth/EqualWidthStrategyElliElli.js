import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyElliElli extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);

        const syncRadiusX2Solver = new Solver("equalWidth2EESolver", [radiusX1], [radiusX2], () => {
            radiusX2.setValue(radiusX1.value);
        });
        const syncRadiusX1Solver = new Solver("equalWidth1EESolver", [radiusX2], [radiusX1], () => {
            radiusX1.setValue(radiusX2.value);
        });

        // Define MFR
        constraint.addMFR(radiusX1, syncRadiusX2Solver)
        constraint.addMFR(radiusX2, syncRadiusX1Solver)

        constraint.solvers = [syncRadiusX1Solver, syncRadiusX2Solver];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(radiusX2.id, constraint.id);
    }
}
