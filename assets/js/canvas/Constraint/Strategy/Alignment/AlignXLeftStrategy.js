import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintGroup from "../../ConstraintGroup";
import TriggerType from "../../TriggerType";

const alignXLeft = (sourceNode, targetNode) => targetNode.x(sourceNode.x());

export default class AlignXLeftStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            category: ConstraintGroup.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignXLeft],
            triggers: [TriggerType.DRAG_MOVE]
        });
    }
}
