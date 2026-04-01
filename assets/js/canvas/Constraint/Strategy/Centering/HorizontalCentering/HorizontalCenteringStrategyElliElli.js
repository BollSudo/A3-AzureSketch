import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import HorizontalCenteringStrategy from "./HorizontalCenteringStrategy";

export default class HorizontalCenteringStrategyElliElli extends HorizontalCenteringStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const ellipseY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Define solvers
        const horizontalCenteringY1Solver = new Solver("horizontalCenteringY1Solver", [ellipseY2], [ellipseY1], () => {
            ellipseY1.setValue(ellipseY2.value);
        });
        const horizontalCenteringY2Solver = new Solver("horizontalCenteringY2Solver", [ellipseY1], [ellipseY2], () => {
            ellipseY2.setValue(ellipseY1.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseY1, horizontalCenteringY2Solver)
        constraint.addMFR(ellipseY2, horizontalCenteringY1Solver)

        constraint.solvers = [horizontalCenteringY2Solver, horizontalCenteringY1Solver];
        cm.registerConstraint(constraint);
        cm.link(ellipseY1.id, constraint.id);
        cm.link(ellipseY2.id, constraint.id);
    }
}