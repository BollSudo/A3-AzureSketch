import Solver from "../../../../Solver";
import constraintManager from "../../../../ConstraintManager";
import * as geometryUtilityFunctions from "../../../../utils/geometryUtilityFunctions";

export default class BinderElliElli {

    bind(constraint, shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        const cm = constraintManager;

        const points = cm.bindProperty(line, "points", constraint.triggers);
        const visible = cm.bindProperty(line, "visible", constraint.triggers);

        const cx1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const cy1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const rx1 = cm.bindProperty(shapeOne, "radiusX", constraint.triggers);
        const ry1 = cm.bindProperty(shapeOne, "radiusY", constraint.triggers);

        const cx2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const cy2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const rx2 = cm.bindProperty(shapeTwo, "radiusX", constraint.triggers);
        const ry2 = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        const solver = new Solver(
            "elli-elli-to-line",
            [cx1, cy1, rx1, ry1, cx2, cy2, rx2, ry2],
            [points],
            () => {
                const p = [...points.value];
                const intersection1 = geometryUtilityFunctions.ellipseLineIntersection(
                    cx1.value, cy1.value, rx1.value, ry1.value,
                    cx1.value, cy1.value, p[2], p[3]
                );
                const intersection2 = geometryUtilityFunctions.ellipseLineIntersection(
                    cx2.value, cy2.value, rx2.value, ry2.value,
                    cx2.value, cy2.value, p[0], p[1]
                );

                const ellipsesOverlap = geometryUtilityFunctions.ellipsesOverlap(
                    cx1.value, cy1.value, rx1.value, ry1.value,
                    cx2.value, cy2.value, rx2.value, ry2.value
                );

                visible.setValue(!ellipsesOverlap);
                // There always should be an intersection
                if (intersection1 && intersection2) {
                    p[0] = intersection1.x;
                    p[1] = intersection1.y;
                    p[2] = intersection2.x;
                    p[3] = intersection2.y;
                }

                points.setValue(p);
            }
        );

        // Define MFRs
        for (const input of solver.inputs) {
            constraint.addMFR(input, solver)
        }

        constraint.solvers = [solver];
        cm.registerConstraint(constraint);
        cm.link(cx1.id, constraint.id);
        cm.link(cy1.id, constraint.id);
        cm.link(cx2.id, constraint.id);
        cm.link(cy2.id, constraint.id);
        cm.link(rx1.id, constraint.id);
        cm.link(ry1.id, constraint.id);
        cm.link(rx2.id, constraint.id);
        cm.link(ry2.id, constraint.id);
        cm.link(points.id, constraint.id);
        cm.link(visible.id, constraint.id);
    }


}
