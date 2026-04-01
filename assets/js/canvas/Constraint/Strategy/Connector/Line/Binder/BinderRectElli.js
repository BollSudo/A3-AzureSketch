import Solver from "../../../../Solver";
import constraintManager from "../../../../ConstraintManager";
import * as geometryUtilityFunctions from "../../../../utils/geometryUtilityFunctions";

export default class BinderRectElli {

    bind(constraint, shapes) {
        let [shapeOne, shapeTwo, line] = shapes;
        const cm = constraintManager;

        if (shapeOne.getClassName() === 'Ellipse') {
            const temp = shapeOne;
            shapeOne = shapeTwo;
            shapeTwo = temp;
            const p = line.points();
            line.points([p[2], p[3], p[0], p[1]]);
        }

        const points = cm.bindProperty(line, "points", constraint.triggers);
        const visible = cm.bindProperty(line, "visible", constraint.triggers);

        const x1 = cm.bindProperty(shapeOne, "x", constraint.triggers);
        const y1 = cm.bindProperty(shapeOne, "y", constraint.triggers);
        const width1 = cm.bindProperty(shapeOne, "width", constraint.triggers);
        const height1 = cm.bindProperty(shapeOne, "height", constraint.triggers);

        const cx2 = cm.bindProperty(shapeTwo, "x", constraint.triggers);
        const cy2 = cm.bindProperty(shapeTwo, "y", constraint.triggers);
        const rx2 = cm.bindProperty(shapeTwo, "radiusX", constraint.triggers);
        const ry2 = cm.bindProperty(shapeTwo, "radiusY", constraint.triggers);

        const solver = new Solver(
            "rect-elli-to-line",
            [x1, y1, width1, height1, cx2, cy2, rx2, ry2],
            [points],
            () => {
                const p = [...points.value];
                const center = geometryUtilityFunctions.getRectangleCenter(x1.value, y1.value, width1.value, height1.value);
                const intersection1 = geometryUtilityFunctions.rectLineIntersection(
                    x1.value, y1.value, width1.value, height1.value,
                    center.x, center.y, p[2], p[3]
                );
                const intersection2 = geometryUtilityFunctions.ellipseLineIntersection(
                    cx2.value, cy2.value, rx2.value, ry2.value,
                    cx2.value, cy2.value, p[0], p[1]
                );

                const ellipseRectOverlap = geometryUtilityFunctions.ellipseRectOverlap(
                    cx2.value, cy2.value, rx2.value, ry2.value,
                    center.x, center.y, width1.value, height1.value
                )

                visible.setValue(!ellipseRectOverlap);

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
        cm.link(cx2.id, constraint.id);
        cm.link(cy2.id, constraint.id);
        cm.link(width1.id, constraint.id);
        cm.link(height1.id, constraint.id);
        cm.link(rx2.id, constraint.id);
        cm.link(ry2.id, constraint.id);
        cm.link(points.id, constraint.id);
        cm.link(visible.id, constraint.id);
    }


}
