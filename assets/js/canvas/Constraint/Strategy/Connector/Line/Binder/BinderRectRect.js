import Solver from "../../../../Solver";
import constraintManager from "../../../../ConstraintManager";
import * as geometryUtilityFunctions from "../../../../utils/geometryUtilityFunctions";

export default class BinderRectRect {

    bind(constraint, shapes) {
        const [shapeOne, shapeTwo, line] = shapes;
        const cm = constraintManager;

        const points = cm.bindProperty(line, "points", constraint.triggers);
        const visible = cm.bindProperty(line, "visible", constraint.triggers);

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const width1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);

        const x2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const y2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const width2 = cm.bindProperty(shapeTwo, "width", constraint.triggers);
        const height2 = cm.bindProperty(shapeTwo, "height", constraint.triggers);

        const solver = new Solver(
            "rect-rect-to-line",
            [x1, y1, width1, height1, x2, y2, width2, height2],
            [points, visible],
            () => {
                const p = [...points.value];
                const center1 = geometryUtilityFunctions.getRectangleCenter(x1.value, y1.value, width1.value, height1.value);
                const center2 = geometryUtilityFunctions.getRectangleCenter(x2.value, y2.value, width2.value, height2.value);

                const intersection1 = geometryUtilityFunctions.rectLineIntersection(
                    x1.value, y1.value, width1.value, height1.value,
                    center1.x, center1.y, p[2], p[3]
                );
                const intersection2 = geometryUtilityFunctions.rectLineIntersection(
                    x2.value, y2.value, width2.value, height2.value,
                    center2.x, center2.y, p[0], p[1]
                );

                const rectsOverlap = geometryUtilityFunctions.rectsOverlap(
                    center1.x, center1.y, width1.value, height1.value,
                    center2.x, center2.y, width2.value, height2.value
                );

                visible.setValue(!rectsOverlap);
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
        cm.link(x1.id, constraint.id);
        cm.link(y1.id, constraint.id);
        cm.link(x2.id, constraint.id);
        cm.link(y2.id, constraint.id);
        cm.link(width1.id, constraint.id);
        cm.link(height1.id, constraint.id);
        cm.link(width2.id, constraint.id);
        cm.link(height2.id, constraint.id);
        cm.link(points.id, constraint.id);
        cm.link(visible.id, constraint.id);
    }


}
