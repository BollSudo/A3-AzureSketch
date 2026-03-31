import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualSizeStrategy from "./EqualSizeStrategy";

export default class EqualSizeStrategyElliRect extends EqualSizeStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusX1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const width2   = cm.bindProperty(shapeTwo, "width",   []);
        const height2  = cm.bindProperty(shapeTwo, "height",  []);

        const syncSize = new Solver("equalSizeER", [radiusX1, radiusY1], [width2, height2], () => {
            width2.setValue(radiusX1.value * 2);
            height2.setValue(radiusY1.value * 2);
        });

        constraint.solvers = [syncSize];
        cm.registerConstraint(constraint);
        cm.link(radiusX1.id, constraint.id);
        cm.link(radiusY1.id, constraint.id);
        cm.link(width2.id,   constraint.id);
        cm.link(height2.id,  constraint.id);
    }
}