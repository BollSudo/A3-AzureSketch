import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyRectElli extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const height1  = cm.bindProperty(shapeOne, "height",  constraint.triggers);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncSolver = new Solver("equalHeightRESolver", [height1], [radiusY2], () => {
            radiusY2.setValue(height1.value / 2);
        });

        constraint.solvers = [syncSolver];
        cm.registerConstraint(constraint);
        cm.link(height1.id,  constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}