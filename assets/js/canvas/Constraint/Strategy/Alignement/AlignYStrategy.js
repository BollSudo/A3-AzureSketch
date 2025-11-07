import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintCategory from "../../ConstraintCategory";
import TriggerType from "../../TriggerType";

// TODO maybe store r-methods in one class if reused a lot
const alignY = (sourceNode, targetNode) => targetNode.y(sourceNode.y());

export default class AlignYStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGN_Y;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            category: ConstraintCategory.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignY],
            triggers: [TriggerType.DRAG_MOVE]
        });
    }
}
