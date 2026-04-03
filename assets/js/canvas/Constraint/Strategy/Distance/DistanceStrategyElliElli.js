import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyElliElli extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        // Ellipse 1 (Center)
        const x1 = cm.bindProperty(shapeOne, "x");
        const y1 = cm.bindProperty(shapeOne, "y");

        // Ellipse 2 (Satellite)
        const x2 = cm.bindProperty(shapeTwo, "x");
        const y2 = cm.bindProperty(shapeTwo, "y");

        let currentDx = x2.value - x1.value;
        let currentDy = y2.value - y1.value;

        const radius = Math.sqrt(currentDx * currentDx + currentDy * currentDy);
        constraint.constants.set("radius", radius);
        constraint.constants.set("satelliteId", shapeTwo.id());

        const centerMovedSolver = new Solver(
            "centerMovedEE",
            [x1, y1],
            [x2, y2],
            () => {
                x2.setValue(x1.value + currentDx);
                y2.setValue(y1.value + currentDy);
            }
        );

        const satelliteMovedSolver = new Solver(
            "satelliteMovedEE",
            [x1, y1, x2, y2],
            [x2, y2],
            () => {
                let curDx = x2.value - x1.value;
                let curDy = y2.value - y1.value;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);

                if (dist !== radius) {
                    const ratio = radius / dist;
                    curDx = curDx * ratio;
                    curDy = curDy * ratio;

                    x2.setValue(x1.value + curDx);
                    y2.setValue(y1.value + curDy);
                }

                currentDx = curDx;
                currentDy = curDy;
            }
        );

        // Define MFRs
        for (const centerVars of [x1, y1]) {
            constraint.addMFR(centerVars, centerMovedSolver);
        }
        for (const satelliteVars of [x2, y2]) {
            constraint.addMFR(satelliteVars, satelliteMovedSolver);
        }

        constraint.solvers = [centerMovedSolver, satelliteMovedSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
    }
}