import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import canvasState from "../../Canvas/CanvasState.js";
import Konva from "konva";

class SquareStrategy extends AbstractShapeStrategy {
    static MIN_SIDE = 5;
    create(position, options = {}) {
        return new Konva.Rect({
            x: position.x,
            y: position.y,
            width: SquareStrategy.MIN_SIDE,
            height: SquareStrategy.MIN_SIDE,
            fill: canvasState.fillColor,
            stroke: canvasState.strokeColor,
            strokeWidth: canvasState.strokeWidth,
            name: 'shape',
            ...options
        });
    }

    update(shape, startPos, currPos) {
        let dx = currPos.x - startPos.x;
        let dy = currPos.y - startPos.y;
        let side = Math.max(Math.abs(dx), Math.abs(dy));
        side = Math.max(side, SquareStrategy.MIN_SIDE);

        // Pour flip le carré si besoin
        let newX = dx >= 0 ? startPos.x : startPos.x - side;
        let newY = dy >= 0 ? startPos.y : startPos.y - side;

        shape.position({ x: newX, y: newY });
        shape.width(side);
        shape.height(side);
    }
}

export default SquareStrategy;