import AlignYStrategy from "./Strategy/Alignement/AlignYStrategy";
import AlignXStrategy from "./Strategy/Alignement/AlignXStrategy";
import ConstraintType from "./ConstraintType";

/**
 * Classe centralizing constraint creation logic
 */
class ConstraintFactory {
    static strategies = {
        [ConstraintType.ALIGN_X]: AlignXStrategy,
        [ConstraintType.ALIGN_Y]: AlignYStrategy,
    };

    /**
     * @param {string} type
     * @param {Konva.Node} sourceNode
     * @param {Konva.Node} targetNode
     * @returns {Constraint}
     */
    createConstraint(type, sourceNode, targetNode) {
        const StrategyClass = ConstraintFactory.strategies[type];
        if (!StrategyClass)
            throw new Error("Unknown constraint type " + type);
        const strategy = new StrategyClass();
        if (!strategy.validate(sourceNode, targetNode)) {
            throw new Error(`Constraint ${type} is invalid for the given source and target`);
        }
        return strategy.create(sourceNode, targetNode);
    }
}


export default ConstraintFactory;