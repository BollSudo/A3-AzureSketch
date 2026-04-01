import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import AlignYTopStrategy from "./AlignYTopStrategy";

export default class AlignYTopStrategyRectRect extends AlignYTopStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Bind variables
        const rectangleY1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rectangleY2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Define solvers
        const alignY1TopSolver = new Solver("alignY1TopSolver", [rectangleY2], [rectangleY1], () => {rectangleY1.setValue(rectangleY2.value);});
        const alignY2TopSolver = new Solver("alignY2TopSolver", [rectangleY1], [rectangleY2], () => {rectangleY2.setValue(rectangleY1.value);});

        // Define MFRs
        constraint.addMFR(rectangleY1, alignY2TopSolver)
        constraint.addMFR(rectangleY2, alignY1TopSolver)

        constraint.solvers = [alignY2TopSolver, alignY1TopSolver];
        cm.registerConstraint(constraint);
        cm.link(rectangleY1.id, constraint.id);
        cm.link(rectangleY2.id, constraint.id);
    }
}