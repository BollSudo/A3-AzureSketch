import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyRectRect extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const height2 = cm.bindProperty(shapeTwo, "height", []);

        const syncHeightSolver = new Solver("equalHeightRRSolver", [height1], [height2], () => {
            height2.setValue(height1.value);
        });

        constraint.solvers = [syncHeightSolver];
        cm.registerConstraint(constraint);
        cm.link(height1.id, constraint.id);
        cm.link(height2.id, constraint.id);
    }
}