import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintGroup from "../../ConstraintGroup";
import TriggerType from "../../TriggerType";
import canvasState from "../../../Canvas/CanvasState";

// TODO maybe store r-methods in one class if reused a lot
const alignYTop = (sourceNode, targetNode) => {
    const sourceBox = canvasState.getTransformedBoundingBox(sourceNode);
    const targetBox = canvasState.getTransformedBoundingBox(targetNode);

    const deltaY = sourceBox.y - targetBox.y;
    targetNode.y(targetNode.y() + deltaY);
};

export default class AlignYTopStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            group: ConstraintGroup.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignYTop],
            triggers: [TriggerType.DRAG_MOVE, TriggerType.TRANSFORM_END, TriggerType.CONSTRAINT_APPLY]
        });
    }
}
