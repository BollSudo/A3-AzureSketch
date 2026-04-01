import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYTopStrategy from "./AlignYTopStrategy";

export default class AlignYTopStrategyElliElli extends AlignYTopStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const ellipseRadiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const ellipseY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const ellipseRadiusY2 = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        // Define solvers
        const alignY1TopSolver = new Solver("alignY1TopSolver", [ellipseY2, ellipseRadiusY2, ellipseRadiusY1], [ellipseY1], () => {
            ellipseY1.setValue(ellipseY2.value - ellipseRadiusY2.value + ellipseRadiusY1.value);
        });
        const alignY2TopSolver = new Solver("alignY2TopSolver", [ellipseY1, ellipseRadiusY1, ellipseRadiusY2], [ellipseY2], () => {
            ellipseY2.setValue(ellipseY1.value - ellipseRadiusY1.value + ellipseRadiusY2.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseY1, alignY2TopSolver)
        constraint.addMFR(ellipseRadiusY1, alignY2TopSolver)
        constraint.addMFR(ellipseY2, alignY1TopSolver)
        constraint.addMFR(ellipseRadiusY2, alignY1TopSolver)

        constraint.solvers = [alignY2TopSolver, alignY1TopSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseY1.id, constraint.id);
        cm.link(ellipseRadiusY1.id, constraint.id);
        cm.link(ellipseY2.id, constraint.id);
        cm.link(ellipseRadiusY2.id, constraint.id);
    }
}