import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyRectRect extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x",      constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y",      constraint.triggers);
        const w1 = cm.bindProperty(shapeOne, "width",  constraint.triggers);
        const h1 = cm.bindProperty(shapeOne, "height", constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x",      constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y",      constraint.triggers);
        const w2 = cm.bindProperty(shapeTwo, "width",  constraint.triggers);
        const h2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        const dx = (x2.value + w2.value / 2) - (x1.value + w1.value / 2);
        const dy = (y2.value + h2.value / 2) - (y1.value + h1.value / 2);
        const radius = Math.sqrt(dx * dx + dy * dy);
        constraint.constants.set("radius", radius);

        const distanceRect2Solver = new Solver(
            "distance2RR",
            [x1, y1, w1, h1, w2, h2],
            [x2, y2],
            () => {
                const cx1 = x1.value + w1.value / 2;
                const cy1 = y1.value + h1.value / 2;
                const cx2 = x2.value + w2.value / 2;
                const cy2 = y2.value + h2.value / 2;

                const curDx = cx2 - cx1;
                const curDy = cy2 - cy1;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x2.setValue(cx1 + curDx * ratio - w2.value / 2);
                y2.setValue(cy1 + curDy * ratio - h2.value / 2);
            }
        );

        const distanceRect1Solver = new Solver(
            "distance1RR",
            [x2, y2, w2, h2, w1, h1],
            [x1, y1],
            () => {
                const cx1 = x1.value + w1.value / 2;
                const cy1 = y1.value + h1.value / 2;
                const cx2 = x2.value + w2.value / 2;
                const cy2 = y2.value + h2.value / 2;

                const curDx = cx1 - cx2;
                const curDy = cy1 - cy2;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x1.setValue(cx2 + curDx * ratio - w1.value / 2);
                y1.setValue(cy2 + curDy * ratio - h1.value / 2);
            }
        );

        // Define MFRs
        for (const rect1Variables of [x1, y1, w1, h1]) {
            constraint.addMFR(rect1Variables, distanceRect1Solver);
        }
        for (const rect2Variables of [x2, y2, w2, h2]) {
            constraint.addMFR(rect2Variables, distanceRect2Solver);
        }

        constraint.solvers = [distanceRect1Solver, distanceRect2Solver];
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