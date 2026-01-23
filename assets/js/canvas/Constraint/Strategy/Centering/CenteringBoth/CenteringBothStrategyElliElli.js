import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import CenteringBothStrategy from "./CenteringBothStrategy";

export default class CenteringBothStrategyElliElli extends CenteringBothStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);

        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        // Solveur pour centrer shapeOne par rapport à shapeTwo
        const solver1 = new Solver(
            "centeringBothElliElliSolver1",
            [x2, y2],
            [x1, y1],
            () => {
                x1.setValue(x2.value);
                y1.setValue(y2.value);
            }
        );

        const solver2 = new Solver(
            "centeringBothElliElliSolver2",
            [x1, y1],
            [x2, y2],
            () => {
                x2.setValue(x1.value);
                y2.setValue(y1.value);
            }
        );

        constraint.solvers = [solver2, solver1];
        cm.registerConstraint(constraint);

        [x1, y1, x2, y2].forEach(v => cm.link(v.id, constraint.id));
    }
}