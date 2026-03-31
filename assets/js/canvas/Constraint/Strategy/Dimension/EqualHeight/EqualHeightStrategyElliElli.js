import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyElliElli extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncRadiusYSolver = new Solver("equalHeightEESolver", [radiusY1], [radiusY2], () => {
            radiusY2.setValue(radiusY1.value);
        });

        constraint.solvers = [syncRadiusYSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusY1.id, constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}