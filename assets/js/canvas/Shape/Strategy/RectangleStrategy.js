import AbstractShapeStrategy from "./AbstractShapeStrategy.js";

class RectangleStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new Konva.Rect({
            x: position.x,
            y: position.y,
            width: 0,
            height: 0,
            fill: 'rgba(0,0,255,0.3)',
            stroke: 'black',
            strokeWidth: 2,
        });
    }
    update(shape, startPos, currPos) {
        shape.width(currPos.x - startPos.x);
        shape.height(currPos.y - startPos.y);
    }
}

export default RectangleStrategy;