import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyRectElli extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x",      constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y",      constraint.triggers);
        const w1 = cm.bindProperty(shapeOne, "width",  constraint.triggers);
        const h1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x",      constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y",      constraint.triggers);

        const cx1 = x1.value + w1.value / 2;
        const cy1 = y1.value + h1.value / 2;
        const cx2 = x2.value;
        const cy2 = y2.value;
        const dx = cx2 - cx1;
        const dy = cy2 - cy1;
        const radius = Math.sqrt(dx * dx + dy * dy);
        constraint.constants.set("radius", radius);

        const clampEllipseSolver = new Solver(
            "distance2RE",
            [x1, y1, w1, h1, x2, y2],
            [x2, y2],
            () => {
                const currentCx1 = x1.value + w1.value / 2;
                const currentCy1 = y1.value + h1.value / 2;

                const curDx = x2.value - currentCx1;
                const curDy = y2.value - currentCy1;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);

                const ratio = radius / dist;
                x2.setValue(currentCx1 + curDx * ratio);
                y2.setValue(currentCy1 + curDy * ratio);
            }
        );

        const clampRectSolver = new Solver(
            "distance1RE",
            [x2, y2, x1, y1, w1, h1],
            [x1, y1],
            () => {
                const currentCx1 = x1.value + w1.value / 2;
                const currentCy1 = y1.value + h1.value / 2;

                const curDx = currentCx1 - x2.value;
                const curDy = currentCy1 - y2.value;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);

                const ratio = radius / dist;
                x1.setValue(x2.value + curDx * ratio - w1.value / 2);
                y1.setValue(y2.value + curDy * ratio - h1.value / 2);
            }
        );

        // Define MFRs
        for (const rectVariables of [x1, y1, w1, h1]) {
            constraint.addMFR(rectVariables, clampRectSolver);
        }
        for (const elliVariables of [x2, y2]) {
            constraint.addMFR(elliVariables, clampEllipseSolver);
        }

        constraint.solvers = [clampRectSolver, clampEllipseSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(w1.id, constraint.id);
        cm.link(h1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
    }
}