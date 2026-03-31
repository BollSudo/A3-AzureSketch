import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualSizeStrategy from "./EqualSizeStrategy";

export default class EqualSizeStrategyElliElli extends EqualSizeStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncSize = new Solver("equalSizeEE", [radiusX1, radiusY1], [radiusX2, radiusY2], () => {
            radiusX2.setValue(radiusX1.value);
            radiusY2.setValue(radiusY1.value);
        });

        constraint.solvers = [syncSize];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(radiusY1.id, constraint.id);
        cm.link(radiusX2.id, constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}