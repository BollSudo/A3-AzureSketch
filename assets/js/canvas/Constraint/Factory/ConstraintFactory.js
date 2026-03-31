import ConstraintType from "../Enums/ConstraintType";
import AlignXLeftStrategy from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategy";
import AlignXRightStrategy from "../Strategy/Alignment/AlignXRight/AlignXRightStrategy";
import AlignYBottomStrategy from "../Strategy/Alignment/AlignYBottom/AlignYBottomStrategy";
import AlignYTopStrategy from "../Strategy/Alignment/AlignYTop/AlignYTopStrategy";
import HorizontalCenteringStrategy from "../Strategy/Centering/HorizontalCentering/HorizontalCenteringStrategy";
import VerticalCenteringStrategy from "../Strategy/Centering/VerticalCentering/VerticalCenteringStrategy";

import AlignXLeftStrategyRectRect from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyRectRect";
import AlignXLeftStrategyRectElli from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyRectElli";
import AlignXLeftStrategyElliRect from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyElliRect";
import AlignXLeftStrategyElliElli from "../Strategy/Alignment/AlignXLeft/AlignXLeftStrategyElliElli";
import AlignXRightStrategyRectRect from "../Strategy/Alignment/AlignXRight/AlignXRightStrategyRectRect";
import AlignXRightStrategyRectElli from "../Strategy/Alignment/AlignXRight/AlignXRightStrategyRectElli";
import AlignXRightStrategyElliRect from "../Strategy/Alignment/AlignXRight/AlignXRightStrategyElliRect";
import AlignXRightStrategyElliElli from "../Strategy/Alignment/AlignXRight/AlignXRightStrategyElliElli";
import AlignYBottomStrategyRectRect from "../Strategy/Alignment/AlignYBottom/AlignYBottomStrategyRectRect";
import AlignYBottomStrategyRectElli from "../Strategy/Alignment/AlignYBottom/AlignYBottomStrategyRectElli";
import AlignYBottomStrategyElliRect from "../Strategy/Alignment/AlignYBottom/AlignYBottomStrategyElliRect";
import AlignYBottomStrategyElliElli from "../Strategy/Alignment/AlignYBottom/AlignYBottomStrategyElliElli";
import AlignYTopStrategyRectRect from "../Strategy/Alignment/AlignYTop/AlignYTopStrategyRectRect";
import AlignYTopStrategyRectElli from "../Strategy/Alignment/AlignYTop/AlignYTopStrategyRectElli";
import AlignYTopStrategyElliRect from "../Strategy/Alignment/AlignYTop/AlignYTopStrategyElliRect";
import AlignYTopStrategyElliElli from "../Strategy/Alignment/AlignYTop/AlignYTopStrategyElliElli";
import HorizontalCenteringStrategyRectRect
    from "../Strategy/Centering/HorizontalCentering/HorizontalCenteringStrategyRectRect";
import HorizontalCenteringStrategyRectElli
    from "../Strategy/Centering/HorizontalCentering/HorizontalCenteringStrategyRectElli";
import HorizontalCenteringStrategyElliRect
    from "../Strategy/Centering/HorizontalCentering/HorizontalCenteringStrategyElliRect";
import HorizontalCenteringStrategyElliElli
    from "../Strategy/Centering/HorizontalCentering/HorizontalCenteringStrategyElliElli";
import VerticalCenteringStrategyRectRect
    from "../Strategy/Centering/VerticalCentering/VerticalCenteringStrategyRectRect";
import VerticalCenteringStrategyRectElli
    from "../Strategy/Centering/VerticalCentering/VerticalCenteringStrategyRectElli";
import VerticalCenteringStrategyElliRect
    from "../Strategy/Centering/VerticalCentering/VerticalCenteringStrategyElliRect";
import VerticalCenteringStrategyElliElli
    from "../Strategy/Centering/VerticalCentering/VerticalCenteringStrategyElliElli";
import LineConnectorStrategy from "../Strategy/Connector/Line/LineConnectorStrategy";
import CenteringBothStrategy from "../Strategy/Centering/CenteringBoth/CenteringBothStrategy";
import EqualWidthStrategy from "../Strategy/Dimension/EqualWidth/EqualWidthStrategy";
import EqualWidthStrategyRectRect from "../Strategy/Dimension/EqualWidth/EqualWidthStrategyRectRect";
import EqualWidthStrategyRectElli from "../Strategy/Dimension/EqualWidth/EqualWidthStrategyRectElli";
import EqualWidthStrategyElliRect from "../Strategy/Dimension/EqualWidth/EqualWidthStrategyElliRect";
import EqualWidthStrategyElliElli from "../Strategy/Dimension/EqualWidth/EqualWidthStrategyElliElli";
import EqualHeightStrategy from "../Strategy/Dimension/EqualHeight/EqualHeightStrategy";
import EqualHeightStrategyRectRect from "../Strategy/Dimension/EqualHeight/EqualHeightStrategyRectRect";
import EqualHeightStrategyRectElli from "../Strategy/Dimension/EqualHeight/EqualHeightStrategyRectElli";
import EqualHeightStrategyElliRect from "../Strategy/Dimension/EqualHeight/EqualHeightStrategyElliRect";
import EqualHeightStrategyElliElli from "../Strategy/Dimension/EqualHeight/EqualHeightStrategyElliElli";
import EqualSizeStrategy from "../Strategy/Dimension/EqualSize/EqualSizeStrategy";
import EqualSizeStrategyRectRect from "../Strategy/Dimension/EqualSize/EqualSizeStrategyRectRect";
import EqualSizeStrategyRectElli from "../Strategy/Dimension/EqualSize/EqualSizeStrategyRectElli";
import EqualSizeStrategyElliRect from "../Strategy/Dimension/EqualSize/EqualSizeStrategyElliRect";
import EqualSizeStrategyElliElli from "../Strategy/Dimension/EqualSize/EqualSizeStrategyElliElli";
import DistanceStrategy from "../Strategy/Distance/DistanceStrategy";
import DistanceStrategyRectRect from "../Strategy/Distance/DistanceStrategyRectRect";
import DistanceStrategyRectElli from "../Strategy/Distance/DistanceStrategyRectElli";
import DistanceStrategyElliRect from "../Strategy/Distance/DistanceStrategyElliRect";
import DistanceStrategyElliElli from "../Strategy/Distance/DistanceStrategyElliElli";
/**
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
        [ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR]: LineConnectorStrategy,
        [ConstraintType.CENTERING.constraints.CENTERING_BOTH]: CenteringBothStrategy,
        [ConstraintType.DIMENSION.constraints.EQUAL_WIDTH]: EqualWidthStrategy,
        [ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT]: EqualHeightStrategy,
        [ConstraintType.DIMENSION.constraints.EQUAL_SIZE]: EqualSizeStrategy,
        [ConstraintType.DISTANCE.constraints.DISTANCE]: DistanceStrategy,
    };

    static specificStrategies = {
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_LEFT]: {
            'Rect-Rect': AlignXLeftStrategyRectRect,
            'Rect-Ellipse': AlignXLeftStrategyRectElli,
            'Ellipse-Rect': AlignXLeftStrategyElliRect,
            'Ellipse-Ellipse': AlignXLeftStrategyElliElli,
        },
        [ConstraintType.ALIGNMENT.constraints.ALIGN_X_RIGHT]: {
            'Rect-Rect': AlignXRightStrategyRectRect,
            'Rect-Ellipse': AlignXRightStrategyRectElli,
            'Ellipse-Rect': AlignXRightStrategyElliRect,
            'Ellipse-Ellipse': AlignXRightStrategyElliElli,
        },
        [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_BOTTOM]: {
            'Rect-Rect': AlignYBottomStrategyRectRect,
            'Rect-Ellipse': AlignYBottomStrategyRectElli,
            'Ellipse-Rect': AlignYBottomStrategyElliRect,
            'Ellipse-Ellipse': AlignYBottomStrategyElliElli,
        },
        [ConstraintType.ALIGNMENT.constraints.ALIGN_Y_TOP]: {
            'Rect-Rect': AlignYTopStrategyRectRect,
            'Rect-Ellipse': AlignYTopStrategyRectElli,
            'Ellipse-Rect': AlignYTopStrategyElliRect,
            'Ellipse-Ellipse': AlignYTopStrategyElliElli,
        },
        [ConstraintType.CENTERING.constraints.HORIZONTAL_CENTERING]: {
            'Rect-Rect': HorizontalCenteringStrategyRectRect,
            'Rect-Ellipse': HorizontalCenteringStrategyRectElli,
            'Ellipse-Rect': HorizontalCenteringStrategyElliRect,
            'Ellipse-Ellipse': HorizontalCenteringStrategyElliElli,
        },
        [ConstraintType.CENTERING.constraints.VERTICAL_CENTERING]: {
            'Rect-Rect': VerticalCenteringStrategyRectRect,
            'Rect-Ellipse': VerticalCenteringStrategyRectElli,
            'Ellipse-Rect': VerticalCenteringStrategyElliRect,
            'Ellipse-Ellipse': VerticalCenteringStrategyElliElli,
        },
        [ConstraintType.DIMENSION.constraints.EQUAL_WIDTH]: {
            'Rect-Rect':       EqualWidthStrategyRectRect,
            'Rect-Ellipse':    EqualWidthStrategyRectElli,
            'Ellipse-Rect':    EqualWidthStrategyElliRect,
            'Ellipse-Ellipse': EqualWidthStrategyElliElli,
        },
        [ConstraintType.DIMENSION.constraints.EQUAL_HEIGHT]: {
            'Rect-Rect':       EqualHeightStrategyRectRect,
            'Rect-Ellipse':    EqualHeightStrategyRectElli,
            'Ellipse-Rect':    EqualHeightStrategyElliRect,
            'Ellipse-Ellipse': EqualHeightStrategyElliElli,
        },
        [ConstraintType.DIMENSION.constraints.EQUAL_SIZE]: {
            'Rect-Rect':       EqualSizeStrategyRectRect,
            'Rect-Ellipse':    EqualSizeStrategyRectElli,
            'Ellipse-Rect':    EqualSizeStrategyElliRect,
            'Ellipse-Ellipse': EqualSizeStrategyElliElli,
        },
        [ConstraintType.DISTANCE.constraints.DISTANCE]: {
            'Rect-Rect':       DistanceStrategyRectRect,
            'Rect-Ellipse':    DistanceStrategyRectElli,
            'Ellipse-Rect':    DistanceStrategyElliRect,
            'Ellipse-Ellipse': DistanceStrategyElliElli,
        },
    };

    /**
     * Get the shape type identifier
     * @param {Konva.Shape | Konva.Group} shape
     * @returns {string} "Rect" or "Ellipse"
     */
    static getShapeType(shape) {
        const className = shape.getClassName();
        if (className === 'CustomText' || className === 'Text') {
            return 'Rect';
        }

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
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     * @returns {class} Strategy class constructor
     */
    static getStrategyClass(type, shapes) {
        if(shapes.length === 2) {
            const [shapeOne, shapeTwo] = shapes;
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
        }

        const BaseStrategyClass = ConstraintFactory.strategies[type];
        if (!BaseStrategyClass) {
            throw new Error("Unknown constraint type " + type);
        }

        return BaseStrategyClass;
    }

    /**
     * @param {string} type
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     * @returns {Constraint}
     */
    createConstraint(type, shapes) {
        if (shapes.length < 2) {
            throw new Error("Cannot create constraint with less than 2 shapes");
        }
        const StrategyClass = ConstraintFactory.getStrategyClass(type, shapes);
        const strategy = new StrategyClass();
        if (!strategy.validate(shapes)) {
            throw new Error(`Constraint ${type} is invalid for the given shapes`);
        }
        return strategy.create(shapes);
    }

    /**
     * @param {Constraint} constraint
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     */
    bindConstraint(constraint, shapes) {
        const StrategyClass = ConstraintFactory.getStrategyClass(constraint.type, shapes);
        const strategy = new StrategyClass();
        strategy.bind(constraint, shapes);
    }
}

export default ConstraintFactory;