import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyRectRect extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x");
        const y1 = cm.bindProperty(shapeOne, "y");
        const w1 = cm.bindProperty(shapeOne, "width");
        const h1 = cm.bindProperty(shapeOne, "height");
        const x2 = cm.bindProperty(shapeTwo, "x");
        const y2 = cm.bindProperty(shapeTwo, "y");
        const w2 = cm.bindProperty(shapeTwo, "width");
        const h2 = cm.bindProperty(shapeTwo, "height");

        let currentDx = (x2.value + w2.value / 2) - (x1.value + w1.value / 2);
        let currentDy = (y2.value + h2.value / 2) - (y1.value + h1.value / 2);

        const radius = Math.sqrt(currentDx * currentDx + currentDy * currentDy);
        constraint.constants.set("radius", radius);
        constraint.constants.set("satelliteId", shapeTwo.id());

        const centerMovedSolver = new Solver(
            "centerMovedRR",
            [x1, y1, w1, h1, w2, h2],
            [x2, y2],
            () => {
                x2.setValue(x1.value + w1.value / 2 + currentDx - w2.value / 2);
                y2.setValue(y1.value + h1.value / 2 + currentDy - h2.value / 2);
            }
        );

        const satelliteMovedSolver = new Solver(
            "satelliteMovedRR",
            [x1, y1, w1, h1, w2, h2, x2, y2],
            [x2, y2],
            () => {
                const cx1 = x1.value + w1.value / 2;
                const cy1 = y1.value + h1.value / 2;
                const cx2 = x2.value + w2.value / 2;
                const cy2 = y2.value + h2.value / 2;

                let curDx = cx2 - cx1;
                let curDy = cy2 - cy1;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);

                if (dist !== radius) {
                    const ratio = radius / dist;
                    curDx = curDx * ratio;
                    curDy = curDy * ratio;

                    x2.setValue(cx1 + curDx - w2.value / 2);
                    y2.setValue(cy1 + curDy - h2.value / 2);
                }

                currentDx = curDx;
                currentDy = curDy;
            }
        );

        // Define MFRs
        for (const centerVars of [x1, y1, w1, h1]) {
            constraint.addMFR(centerVars, centerMovedSolver);
        }
        for (const satelliteVars of [x2, y2, w2, h2]) {
            constraint.addMFR(satelliteVars, satelliteMovedSolver);
        }

        constraint.solvers = [centerMovedSolver, satelliteMovedSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(w1.id, constraint.id);
        cm.link(h1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(w2.id, constraint.id);
        cm.link(h2.id, constraint.id);
    }
}