import AbstractConstraintStrategy from "../AbstractConstraintStrategy.js";
import Constraint from "../../Constraint.js";
import ConstraintType from "../../ConstraintType";
import ConstraintGroup from "../../ConstraintGroup";
import TriggerType from "../../TriggerType";

// TODO maybe store r-methods in one class if reused a lot
const alignYTop = (sourceNode, targetNode) => targetNode.y(sourceNode.y());

export default class AlignYTopStrategy extends AbstractConstraintStrategy {
    create(sourceNode, targetNode) {
        const type = ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP;
        const sourceId = sourceNode.id();
        const targetId = targetNode.id();
        return new Constraint({
            id: `${sourceId}_${type}_${targetId}`,
            type: type,
            category: ConstraintGroup.ALIGNEMENT,
            priority: 0,
            sourceId: sourceId,
            targetId: targetId,
            solvers: [alignYTop],
            triggers: [TriggerType.DRAG_MOVE]
        });
    }
}
