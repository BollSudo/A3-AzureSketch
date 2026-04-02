import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyElliElli extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);

        const dx = x2.value - x1.value;
        const dy = y2.value - y1.value;
        const radius = Math.sqrt(dx * dx + dy * dy);
        constraint.constants.set("radius", radius);

        const clampShape1Solver = new Solver(
            "distance1EE",
            [x2, y2, x1, y1],
            [x1, y1],
            () => {
                const curDx = x1.value - x2.value;
                const curDy = y1.value - y2.value;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x1.setValue(x2.value + curDx * ratio);
                y1.setValue(y2.value + curDy * ratio);
            }
        );

        const clampShape2Solver = new Solver(
            "distance2EE",
            [x1, y1, x2, y2],
            [x2, y2],
            () => {
                const curDx = x2.value - x1.value;
                const curDy = y2.value - y1.value;
                const dist = Math.sqrt(curDx * curDx + curDy * curDy);
                const ratio = radius / dist;
                x2.setValue(x1.value + curDx * ratio);
                y2.setValue(y1.value + curDy * ratio);
            }
        );

        // Define MFRs
        for (const elli1Variables of [x1, y1]) {
            constraint.addMFR(elli1Variables, clampShape1Solver);
        }
        for (const elli2Variables of [x2, y2]) {
            constraint.addMFR(elli2Variables, clampShape2Solver);
        }

        constraint.solvers = [clampShape1Solver, clampShape2Solver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
    }
}