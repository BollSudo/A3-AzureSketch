import constraintManager from "../../ConstraintManager";
import Solver from "../../Solver";
import DistanceStrategy from "./DistanceStrategy";

export default class DistanceStrategyElliRect extends DistanceStrategy {
    _bind(constraint, shapeOne, shapeTwo) {
        const cm = constraintManager;

        const x1 = cm.bindProperty(shapeOne, "x",      constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y",      constraint.triggers);
        const x2 = cm.bindProperty(shapeTwo, "x",      constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y",      constraint.triggers);
        const w2 = cm.bindProperty(shapeTwo, "width",  constraint.triggers);
        const h2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        const dx = (x2.value + w2.value / 2) - x1.value;
        const dy = (y2.value + h2.value / 2) - y1.value;

        const distanceSolver = new Solver(
            "distanceER",
            [x1, y1, w2, h2],
            [x2, y2],
            () => {
                x2.setValue(x1.value + dx - w2.value / 2);
                y2.setValue(y1.value + dy - h2.value / 2);
            }
        );

        constraint.solvers = [distanceSolver];
        cm.registerConstraint(constraint);
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(w2.id, constraint.id);
        cm.link(h2.id, constraint.id);
    }
}