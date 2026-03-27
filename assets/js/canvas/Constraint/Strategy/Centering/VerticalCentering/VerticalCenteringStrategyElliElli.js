import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import VerticalCenteringStrategy from "./VerticalCenteringStrategy";

export default class VerticalCenteringStrategyElliElli extends VerticalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseX1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const ellipseX2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);

        // Define solvers
        const horizontalCenteringX1Solver = new Solver("horizontalCenteringX1Solver", [ellipseX2], [ellipseX1], () => {
            ellipseX1.setValue(ellipseX2.value);
        });
        const horizontalCenteringX2Solver = new Solver("horizontalCenteringX2Solver", [ellipseX1], [ellipseX2], () => {
            ellipseX2.setValue(ellipseX1.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseX1, horizontalCenteringX2Solver)
        constraint.addMFR(ellipseX2, horizontalCenteringX1Solver)

        constraint.solvers = [horizontalCenteringX2Solver, horizontalCenteringX1Solver];
        cm.registerConstraint(constraint);
        cm.link(ellipseX1.id, constraint.id);
        cm.link(ellipseX2.id, constraint.id);
    }
}