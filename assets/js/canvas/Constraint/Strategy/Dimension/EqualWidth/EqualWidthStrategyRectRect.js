import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import EqualWidthStrategy from "./EqualWidthStrategy";

export default class EqualWidthStrategyRectRect extends EqualWidthStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const width1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const width2 = cm.bindProperty(shapeTwo, "width", []);

        const syncWidth2Solver = new Solver("equalWidth2RRSolver", [width1], [width2], () => {
            width2.setValue(width1.value);
        });
        const syncWidth1Solver = new Solver("equalWidth1RRSolver", [width2], [width1], () => {
            width1.setValue(width2.value);
        });

        // Define MFR
        constraint.addMFR(width1, syncWidth2Solver);
        constraint.addMFR(width2, syncWidth1Solver);

        constraint.solvers = [syncWidth2Solver, syncWidth1Solver];
        cm.registerConstraint(constraint);
        cm.link(width1.id, constraint.id);
        cm.link(width2.id, constraint.id);
    }
}
