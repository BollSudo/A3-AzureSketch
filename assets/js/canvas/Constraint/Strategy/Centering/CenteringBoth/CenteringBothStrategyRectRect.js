import constraintManager from "../../../ConstraintManager";
import Solver from "../../../Solver";
import CenteringBothStrategy from "./CenteringBothStrategy";

export default class CenteringBothStrategyRectRect extends CenteringBothStrategy {
    _bind(constraint, shapeParent, shapeChild) {
        const cm = constraintManager;

        const xChild = cm.bindProperty(shapeParent, "x", constraint.triggers);
        const yChild = cm.bindProperty(shapeParent, "y", constraint.triggers);
        const wChild = cm.bindProperty(shapeParent, "width", constraint.triggers);
        const hChild = cm.bindProperty(shapeParent, "height", constraint.triggers);

        const xParent = cm.bindProperty(shapeChild, "x", constraint.triggers);
        const yParent = cm.bindProperty(shapeChild, "y", constraint.triggers);
        const wParent = cm.bindProperty(shapeChild, "width", constraint.triggers);
        const hParent = cm.bindProperty(shapeChild, "height", constraint.triggers);

        const solver = new Solver(
            "centeringUnidirectionalRectRect",
            [xParent, yParent, wParent, hParent, wChild, hChild],
            [xChild, yChild],
            () => {
                xChild.setValue(xParent.value + wParent.value / 2 - wChild.value / 2);
                yChild.setValue(yParent.value + hParent.value / 2 - hChild.value / 2);
            }
        );

        constraint.solvers = [solver];
        cm.registerConstraint(constraint);

        [xChild, yChild, wChild, hChild, xParent, yParent, wParent, hParent].forEach(v => cm.link(v.id, constraint.id));

        solver.solve();
    }
}