import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyElliRect extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const height2  = cm.bindProperty(shapeTwo, "height",  []);

        const syncSolver = new Solver("equalHeightERSolver", [radiusY1], [height2], () => {
            height2.setValue(radiusY1.value * 2);
        });

        constraint.solvers = [syncSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusY1.id, constraint.id);
        cm.link(height2.id,  constraint.id);
    }
}