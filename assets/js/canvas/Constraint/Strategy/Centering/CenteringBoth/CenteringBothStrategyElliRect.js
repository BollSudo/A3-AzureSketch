import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import CenteringBothStrategy from "./CenteringBothStrategy";

export default class CenteringBothStrategyElliRect extends CenteringBothStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);

        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const w2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);
        const h2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        // Solveur pour centrer ellipse par rapport au rectangle
        const solver1 = new Solver(
            "centeringBothElliRectSolver1",
            [x2, y2, w2, h2],
            [x1, y1],
            () => {
                x1.setValue(x2.value + w2.value / 2);
                y1.setValue(y2.value + h2.value / 2);
            }
        );

        const solver2 = new Solver(
            "centeringBothElliRectSolver2",
            [x1, y1, w2, h2],
            [x2, y2],
            () => {
                x2.setValue(x1.value - w2.value / 2);
                y2.setValue(y1.value - h2.value / 2);
            }
        );

        constraint.solvers = [solver2, solver1];
        cm.registerConstraint(constraint);

        [x1, y1, x2, y2, w2, h2].forEach(v => cm.link(v.id, constraint.id));
    }
}