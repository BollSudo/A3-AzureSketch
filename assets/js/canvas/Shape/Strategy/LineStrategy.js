import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import canvasState from "../../Canvas/CanvasState.js";
import Konva from "konva";

class LineStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new Konva.Line({
            points: [position.x, position.y],
            stroke: canvasState.strokeColor,
            strokeWidth: canvasState.strokeWidth,
            lineCap: 'round',
            lineJoin: 'round',
            name: 'shape',
            ...options
        });
    }

    update(shape, startPos, currPos) {
        shape.points([startPos.x, startPos.y, currPos.x, currPos.y]);
    }
}

export default LineStrategy;