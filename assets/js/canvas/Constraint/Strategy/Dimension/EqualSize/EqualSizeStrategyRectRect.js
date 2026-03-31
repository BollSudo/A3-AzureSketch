import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualSizeStrategy from "./EqualSizeStrategy";

export default class EqualSizeStrategyRectRect extends EqualSizeStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1  = cm.bindProperty(shapeOne, "width",  constraint.triggers);
        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const width2  = cm.bindProperty(shapeTwo, "width",  []);
        const height2 = cm.bindProperty(shapeTwo, "height", []);

        const syncSize = new Solver("equalSizeRR", [width1, height1], [width2, height2], () => {
            width2.setValue(width1.value);
            height2.setValue(height1.value);
        });

        constraint.solvers = [syncSize];
        cm.registerConstraint(constraint);
        cm.link(width1.id,  constraint.id);
        cm.link(height1.id, constraint.id);
        cm.link(width2.id,  constraint.id);
        cm.link(height2.id, constraint.id);
    }
}