import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyRectRect extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const width2 = cm.bindProperty(shapeTwo, "width", []);

        const syncWidthSolver = new Solver("equalWidthRRSolver", [width1], [width2], () => {
            width2.setValue(width1.value);
        });

        constraint.solvers = [syncWidthSolver];
        cm.registerConstraint(constraint);
        cm.link(width1.id, constraint.id);
        cm.link(width2.id, constraint.id);
    }
}
