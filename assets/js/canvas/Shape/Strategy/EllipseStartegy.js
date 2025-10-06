import AbstractShapeStrategy from "./AbstractShapeStrategy.js";

class EllipseStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new Konva.Ellipse({
            x: position.x,
            y: position.y,
            radiusX: 0,
            radiusY: 0,
            fill: 'rgba(0,255,0,0.3)',
            stroke: 'black',
            strokeWidth: 2,
        });
    }
    update(shape, startPos, currPos) {
        const rx = Math.abs(currPos.x - startPos.x) / 2;
        const ry = Math.abs(currPos.y - startPos.y) / 2;
        shape.radiusX(rx);
        shape.radiusY(ry);
        shape.position({
            x: startPos.x + (currPos.x - startPos.x) / 2,
            y: startPos.y + (currPos.y - startPos.y) / 2,
        });
    }
}

export default EllipseStrategy