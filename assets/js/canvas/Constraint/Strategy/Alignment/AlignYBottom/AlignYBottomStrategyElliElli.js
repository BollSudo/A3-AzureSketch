import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYBottomStrategy from "./AlignYBottomStrategy";

export default class AlignYBottomStrategyElliElli extends AlignYBottomStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const ellipseY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const ellipseRadiusY1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);
        const ellipseY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const ellipseRadiusY2 = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        // Define solvers
        const alignY1BottomSolver = new Solver("alignY1BottomSolver", [ellipseY2, ellipseRadiusY2, ellipseRadiusY1], [ellipseY1], () => {
            ellipseY1.setValue(ellipseY2.value + ellipseRadiusY2.value - ellipseRadiusY1.value);
        });
        const alignY2BottomSolver = new Solver("alignY2BottomSolver", [ellipseY1, ellipseRadiusY1, ellipseRadiusY2], [ellipseY2], () => {
            ellipseY2.setValue(ellipseY1.value + ellipseRadiusY1.value - ellipseRadiusY2.value);
        });

        // Define MFRs
        constraint.addMFR(ellipseY1, alignY2BottomSolver)
        constraint.addMFR(ellipseRadiusY1, alignY2BottomSolver)
        constraint.addMFR(ellipseY2, alignY1BottomSolver)
        constraint.addMFR(ellipseRadiusY2, alignY1BottomSolver)

        constraint.solvers = [alignY2BottomSolver, alignY1BottomSolver];
        cm.registerConstraint(constraint);
        cm.link(ellipseY1.id, constraint.id);
        cm.link(ellipseRadiusY1.id, constraint.id);
        cm.link(ellipseY2.id, constraint.id);
        cm.link(ellipseRadiusY2.id, constraint.id);
    }
}