import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";

class CircleStrategy extends AbstractShapeStrategy {
    static MIN_RADIUS = 5;
    create(position, options = {}) {
        return new Konva.Circle({
            x: position.x,
            y: position.y,
            radius: CircleStrategy.MIN_RADIUS,
            ...this.commonOptions,
            ...options,
        });
    }

    update(shape, startPos, currPos) {
        const dx = currPos.x - startPos.x;
        const dy = currPos.y - startPos.y;
        shape.radius(Math.max(CircleStrategy.MIN_RADIUS, Math.sqrt(dx*dx + dy*dy)));
    }
}

export default CircleStrategy;