import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";

class LineStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new Konva.Line({
            points: [position.x, position.y],
            lineCap: 'round',
            lineJoin: 'round',
            ...this.commonOptions,
            ...options
        });
    }

    update(shape, startPos, currPos) {
        shape.points([startPos.x, startPos.y, currPos.x, currPos.y]);
    }
}

export default LineStrategy;