import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualSizeStrategy from "./EqualSizeStrategy";

export default class EqualSizeStrategyRectElli extends EqualSizeStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1   = cm.bindProperty(shapeOne, "width",   constraint.triggers);
        const height1  = cm.bindProperty(shapeOne, "height",  constraint.triggers);
        const radiusX2 = cm.bindProperty(shapeTwo, "radiusX", []);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncSize = new Solver("equalSizeRE", [width1, height1], [radiusX2, radiusY2], () => {
            radiusX2.setValue(width1.value / 2);
            radiusY2.setValue(height1.value / 2);
        });

        constraint.solvers = [syncSize];
        cm.registerConstraint(constraint);
        cm.link(width1.id,   constraint.id);
        cm.link(height1.id,  constraint.id);
        cm.link(radiusX2.id, constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}