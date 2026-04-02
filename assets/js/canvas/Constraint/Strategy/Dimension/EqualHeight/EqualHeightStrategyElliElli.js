import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyElliElli extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncRadiusY2Solver = new Solver("equalHeight2EESolver", [radiusY1], [radiusY2], () => {
            radiusY2.setValue(radiusY1.value);
        });
        const syncRadiusY1Solver = new Solver("equalHeight1EESolver", [radiusY2], [radiusY1], () => {
            radiusY1.setValue(radiusY2.value);
        });

        // Define MFRs
        constraint.addMFR(radiusY1, syncRadiusY2Solver);
        constraint.addMFR(radiusY2, syncRadiusY1Solver);

        constraint.solvers = [syncRadiusY2Solver, syncRadiusY1Solver];
        cm.registerConstraint(constraint);
        cm.link(radiusY1.id, constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}