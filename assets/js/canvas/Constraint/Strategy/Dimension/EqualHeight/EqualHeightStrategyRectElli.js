import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyRectElli extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const height1  = cm.bindProperty(shapeOne, "height",  constraint.triggers);
        const radiusY2 = cm.bindProperty(shapeTwo, "radiusY", []);

        const syncRadiusSolver = new Solver("equalHeight2RESolver", [height1], [radiusY2], () => {
            radiusY2.setValue(height1.value / 2);
        });
        const syncHeightSolver = new Solver("equalHeight1RESolver", [radiusY2], [height1], () => {
            height1.setValue(radiusY2.value * 2);
        })

        // Define MFRs
        constraint.addMFR(height1, syncRadiusSolver);
        constraint.addMFR(radiusY2, syncHeightSolver);

        constraint.solvers = [syncHeightSolver, syncRadiusSolver];
        cm.registerConstraint(constraint);
        cm.link(height1.id,  constraint.id);
        cm.link(radiusY2.id, constraint.id);
    }
}