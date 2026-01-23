import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import CenteringBothStrategy from "./CenteringBothStrategy";

export default class CenteringBothStrategyRectElli extends CenteringBothStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const w1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const h1 = cm.bindProperty(shapeOne, "height", constraint.triggers);

        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Solveur pour centrer rectangle par rapport à l'ellipse
        const solver1 = new Solver(
            "centeringBothRectElliSolver1",
            [x2, y2, w1, h1],
            [x1, y1],
            () => {
                x1.setValue(x2.value - w1.value / 2);
                y1.setValue(y2.value - h1.value / 2);
            }
        );

        const solver2 = new Solver(
            "centeringBothRectElliSolver2",
            [x1, y1, w1, h1],
            [x2, y2],
            () => {
                x2.setValue(x1.value + w1.value / 2);
                y2.setValue(y1.value + h1.value / 2);
            }
        );

        constraint.solvers = [solver2, solver1];
        cm.registerConstraint(constraint);

        [x1, y1, w1, h1, x2, y2].forEach(v => cm.link(v.id, constraint.id));
    }
}