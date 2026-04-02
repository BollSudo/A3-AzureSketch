import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyElliRect extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const radiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const height2  = cm.bindProperty(shapeTwo, "height",  []);

        const syncRadiusSolver = new Solver("equalHeight1ERSolver", [height2], [radiusY1], () => {
            radiusY1.setValue(height2.value / 2);
        });
        const syncHeightSolver = new Solver("equalHeight2ERSolver", [radiusY1], [height2], () => {
            height2.setValue(radiusY1.value * 2);
        })

        // Define MFRs
        constraint.addMFR(height2, syncRadiusSolver);
        constraint.addMFR(radiusY1, syncHeightSolver);

        constraint.solvers = [syncHeightSolver, syncRadiusSolver];
        cm.registerConstraint(constraint);
        cm.link(radiusY1.id, constraint.id);
        cm.link(height2.id,  constraint.id);
    }
}