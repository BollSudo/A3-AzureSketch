import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintCategory from "../../ConstraintCategory";
import TriggerType from "../../TriggerType";

const alignX = (sourceNode, targetNode) => targetNode.x(sourceNode.x());

export default class AlignXStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGN_X;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            category: ConstraintCategory.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignX],
            triggers: [TriggerType.DRAG_MOVE]
        });
    }
}
