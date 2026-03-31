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

        const distanceSolver = new Solver(
            "distanceRR",
            [x1, y1, w1, h1, w2, h2],
            [x2, y2],
            () => {
                x2.setValue(x1.value + w1.value / 2 + dx - w2.value / 2);
                y2.setValue(y1.value + h1.value / 2 + dy - h2.value / 2);
            }
        );

        constraint.solvers = [distanceSolver];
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