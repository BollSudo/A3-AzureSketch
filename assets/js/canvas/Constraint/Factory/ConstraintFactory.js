import ConstraintType from "../Enums/ConstraintType";
import AlignXRightStrategy from "../Strategy/Alignment/AlignXRightStrategy";
import AlignYBottomStrategy from "../Strategy/Alignment/AlignYBottomStrategy";
import AlignXLeftStrategy from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategy";
import AlignXLeftStrategyRectRect from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyRectRect";
import AlignXLeftStrategyRectElli from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyRectElli";
import AlignXLeftStrategyElliRect from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyElliRect";
import AlignXLeftStrategyElliElli from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyElliElli";

/**
 * Classe centralizing constraint creation and binding logic
 */
class ConstraintFactory {
    static strategies = {
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT]: AlignXLeftStrategy,
        [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP]: AlignYTopStrategy,
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_RIGHT]: AlignXRightStrategy,
        [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_BOTTOM]: AlignYBottomStrategy,
        [ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING]: HorizontalCenteringStrategy,
        [ConstraintType.CENTERING.constraints.VERTICAL_CENTERING]: VerticalCenteringStrategy,
    };

    static specificStrategies = {
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT]: {
            'Rect-Rect': AlignXLeftStrategyRectRect,
            'Rect-Ellipse': AlignXLeftStrategyRectElli,
            'Ellipse-Rect': AlignXLeftStrategyElliRect,
            'Ellipse-Ellipse': AlignXLeftStrategyElliElli,
        },

    /**
     * Get the shape type identifier
     * @param {Konva.Shape | Konva.Group} shape
     * @returns {string} "Rect" or "Ellipse"
     */
    static getShapeType(shape) {
        const className = shape.getClassName();

        if (className === 'Rect') {
            return 'Rect';
        } else if (className === 'Group') {
            const shapeType = shape.getAttr('shapeType');
            return shapeType === 'ellipse' ? 'Ellipse' : 'Rect';
        } else if (className === 'Ellipse') {
            return 'Ellipse';
        }

        throw new Error(`Unknown shape type: ${className}`);
    }

    /**
     * Get the appropriate strategy class for given constraint type and shapes
     * @param {string} type constraint type
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @returns {class} Strategy class constructor
     */
    static getStrategyClass(type, shapeOne, shapeTwo) {
        const specificStrategiesForType = ConstraintFactory.specificStrategies[type];

        if (specificStrategiesForType) {
            const typeOne = ConstraintFactory.getShapeType(shapeOne);
            const typeTwo = ConstraintFactory.getShapeType(shapeTwo);
            const key = `${typeOne}-${typeTwo}`;

            const SpecificStrategyClass = specificStrategiesForType[key];
            if (SpecificStrategyClass) {
                return SpecificStrategyClass;
            }
        }
        const BaseStrategyClass = ConstraintFactory.strategies[type];
        if (!BaseStrategyClass) {
            throw new Error("Unknown constraint type " + type);
        }

        return BaseStrategyClass;
    }

    /**
     * @param {string} type
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @returns {Constraint}
     */
    createConstraint(type, shapeOne, shapeTwo) {
        if (shapeOne === shapeTwo) {
            throw new Error("Cannot create constraint between the same shape");
        }
        const StrategyClass = ConstraintFactory.getStrategyClass(type, shapeOne, shapeTwo);
        const strategy = new StrategyClass();
        if (!strategy.validate(shapeOne, shapeTwo)) {
            throw new Error(`Constraint ${type} is invalid for the given shapes`);
        }
        return strategy.create(shapeOne, shapeTwo);
    }

    /**
     * @param {Constraint} constraint
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     */
    bindConstraint(constraint, shapeOne, shapeTwo) {
        const StrategyClass = ConstraintFactory.getStrategyClass(constraint.type, shapeOne, shapeTwo);
        const strategy = new StrategyClass();
        strategy.bind(constraint, shapeOne, shapeTwo);
    }
}

export default ConstraintFactory;