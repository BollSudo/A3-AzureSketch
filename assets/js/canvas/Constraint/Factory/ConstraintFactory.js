import AlignYTopStrategy from "../Strategy/Alignment/AlignYTopStrategy";
import AlignXLeftStrategy from "../Strategy/Alignment/AlignXLeftStrategy";
import ConstraintType from "../Enums/ConstraintType";

/**
 * Classe centralizing constraint creation and binding logic
 */
class ConstraintFactory {
    static strategies = {
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT]: AlignXLeftStrategy,
        [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP]: AlignYTopStrategy,
    };

    /**
     * @param {string} type
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @returns {Constraint}
     */
    createConstraint(type, shapeOne, shapeTwo) {
        if (shapeOne === shapeTwo) {
            throw new Error("Cannot create constraint between the same node");
        }
        const StrategyClass = ConstraintFactory.strategies[type];
        if (!StrategyClass)
            throw new Error("Unknown constraint type " + type);
        const strategy = new StrategyClass();
        if (!strategy.validate(shapeOne, shapeTwo)) {
            throw new Error(`Constraint ${type} is invalid for the given source and target`);
        }
        return strategy.create(shapeOne, shapeTwo);
    }

    /**
     * @param {Constraint} constraint
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     */
    bindConstraint(constraint, shapeOne, shapeTwo) {
        const StrategyClass = ConstraintFactory.strategies[constraint.type];
        if (!StrategyClass)
            throw new Error("Unknown constraint type " + constraint.type);
        const strategy = new StrategyClass();
        strategy.bind(constraint, shapeOne, shapeTwo);
    }
}


export default ConstraintFactory;