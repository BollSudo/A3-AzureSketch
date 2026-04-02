import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualHeightStrategy from "./EqualHeightStrategy";

export default class EqualHeightStrategyRectRect extends EqualHeightStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const height2 = cm.bindProperty(shapeTwo, "height", []);

        const syncHeight2Solver = new Solver("equalHeight2RRSolver", [height1], [height2], () => {
            height2.setValue(height1.value);
        });
        const syncHeight1Solver = new Solver("equalHeight1RRSolver", [height2], [height1], () => {
            height1.setValue(height2.value);
        });

        // Define MFRs
        constraint.addMFR(height1, syncHeight2Solver);
        constraint.addMFR(height2, syncHeight1Solver);

        constraint.solvers = [syncHeight1Solver, syncHeight2Solver];
        cm.registerConstraint(constraint);
        cm.link(height1.id, constraint.id);
        cm.link(height2.id, constraint.id);
    }
}