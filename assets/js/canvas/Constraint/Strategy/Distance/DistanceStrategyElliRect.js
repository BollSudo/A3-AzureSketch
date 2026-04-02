import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyElliRect extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const w2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);
        const h2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        const cx1 = x1.value;
        const cy1 = y1.value;
        const cx2 = x2.value + w2.value / 2;
        const cy2 = y2.value + h2.value / 2;
        const dx = cx2 - cx1;
        const dy = cy2 - cy1;
        const radius = Math.sqrt(dx * dx + dy * dy);
        constraint.constants.set("radius", radius);

        const clampEllipseSolver = new Solver(
            "distance1ER",
            [x2, y2, w2, h2, x1, y1],
            [x1, y1],
            () => {
                const currentCx2 = x2.value + w2.value / 2;
                const currentCy2 = y2.value + h2.value / 2;
                const curDx = x1.value - currentCx2;
                const curDy = y1.value - currentCy2;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x1.setValue(currentCx2 + curDx * ratio);
                y1.setValue(currentCy2 + curDy * ratio);
            }
        );

        const clampRectSolver = new Solver(
            "distance2ER",
            [x1, y1, x2, y2, w2, h2],
            [x2, y2],
            () => {
                const currentCx2 = x2.value + w2.value / 2;
                const currentCy2 = y2.value + h2.value / 2;
                const curDx = currentCx2 - x1.value;
                const curDy = currentCy2 - y1.value;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x2.setValue(x1.value + curDx * ratio - w2.value / 2);
                y2.setValue(y1.value + curDy * ratio - h2.value / 2);
            }
        );

        // Define MFRs
        for (const elliVariables of [x1, y1]) {
            constraint.addMFR(elliVariables, clampEllipseSolver);
        }
        for (const rectVariables of [x2, y2, w2, h2]) {
            constraint.addMFR(rectVariables, clampRectSolver);
        }

        constraint.solvers = [clampEllipseSolver, clampRectSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(w2.id, constraint.id);
        cm.link(h2.id, constraint.id);
    }
}