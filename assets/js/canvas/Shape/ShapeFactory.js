import ShapeType from "./ShapeType.js";
import Position from "../Geometry2D/Position.js";
import RectangleStrategy from "./Strategy/RectangleStrategy.js";
import CircleStrategy from "./Strategy/CircleStrategy.js";
import EllipseStrategy from "./Strategy/EllipseStrategy.js";
import LineStrategy from "./Strategy/LineStrategy.js";
import SquareStrategy from "./Strategy/SquareStrategy.js";
import TextStrategy from "./Strategy/TextStrategy";

class ShapeFactory {
    static strategies = {
        [ShapeType.RECT]: RectangleStrategy,
        //[ShapeType.SQUARE]: SquareStrategy,
        //[ShapeType.CIRCLE]: CircleStrategy,
        [ShapeType.ELLIPSE]: EllipseStrategy,
        [ShapeType.LINE]: LineStrategy,
        [ShapeType.TEXT]: TextStrategy
    };

    /**
     @param {string} type
     @param {Position} position
     @param options
     */
    createShape(type, position, options = {}) {
        /** @type {typeof AbstractShapeStrategy} */
        const StrategyClass = ShapeFactory.strategies[type];
        if (!StrategyClass)
            throw new Error("Unknown shape type " + type);
        const strategy = new StrategyClass();
        const shape = strategy.create(position, options);
        shape.strokeScaleEnabled(false);
        return shape;
    }
}

export default ShapeFactory