import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintGroup from "../../ConstraintGroup";
import TriggerType from "../../TriggerType";
import canvasState from "../../../Canvas/CanvasState";

const alignXLeft = (sourceNode, targetNode) => {
    const sourceBox = canvasState.getTransformedBoundingBox(sourceNode);
    const targetBox = canvasState.getTransformedBoundingBox(targetNode);

    const deltaX = sourceBox.x - targetBox.x;
    targetNode.x(targetNode.x() + deltaX);
}

export default class AlignXLeftStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            group: ConstraintGroup.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignXLeft],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END, TriggerType.CONSTRAINT_APPLY]
        });
    }
}
