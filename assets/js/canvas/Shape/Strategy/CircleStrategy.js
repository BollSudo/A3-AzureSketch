import AbstractShapeStrategy from "./AbstractShapeStrategy.js";

class CircleStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new Konva.Circle({
            x: position.x,
            y: position.y,
            radius: 0,
            fill: 'rgba(255,0,0,0.3)',
            stroke: 'black',
            strokeWidth: 2,
        });
    }
    update(shape, startPos, currPos) {
        const dx = currPos.x - startPos.x;
        const dy = currPos.y - startPos.y;
        shape.radius(Math.sqrt(dx*dx + dy*dy));
    }
}

export default CircleStrategy;