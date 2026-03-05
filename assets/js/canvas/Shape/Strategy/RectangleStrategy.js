import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";

class RectangleStrategy extends AbstractShapeStrategy {
    static MIN_WIDTH = 5;
    static MIN_HEIGHT = 5;
    create(position, options = {}) {
        return new Konva.Rect({
            x: position.x,
            y: position.y,
            width: RectangleStrategy.MIN_WIDTH,
            height: RectangleStrategy.MIN_HEIGHT,
            ...this.commonOptions,
            ...options
        });
    }

    update(shape, startPos, currPos, shiftKey = false) {
        const dx = currPos.x - startPos.x;
        const dy = currPos.y - startPos.y;
        let width = Math.max(Math.abs(dx), RectangleStrategy.MIN_WIDTH);
        let height = Math.max(Math.abs(dy), RectangleStrategy.MIN_HEIGHT);
        if (shiftKey) {
            const side = Math.max(width, height);
            width = side;
            height = side;
        }
        const finalWidth = dx >= 0 ? width : -width;
        const finalHeight = dy >= 0 ? height : -height;
        shape.width(finalWidth);
        shape.height(finalHeight);
    }
}

export default RectangleStrategy;