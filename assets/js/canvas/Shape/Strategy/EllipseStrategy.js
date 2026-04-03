import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";

class EllipseStrategy extends AbstractShapeStrategy {
    static MIN_RX = 5;
    static MIN_RY = 5;
    create(position, options = {}) {
        return new Konva.Ellipse({
            x: position.x,
            y: position.y,
            radiusX: EllipseStrategy.MIN_RX,
            radiusY: EllipseStrategy.MIN_RY,
            ...this.commonOptions,
            ...options
        });
    }

    update(shape, startPos, currPos, shiftKey = false) {
        const dx = currPos.x - startPos.x;
        const dy = currPos.y - startPos.y;
        const rx = Math.abs(dx) / 2;
        const ry = Math.abs(dy) / 2;
        let finalRx = Math.max(EllipseStrategy.MIN_RX, rx);
        let finalRy = Math.max(EllipseStrategy.MIN_RY, ry);
        if (shiftKey) {
            const radius = Math.max(finalRx, finalRy);
            finalRx = radius;
            finalRy = radius;
        }
        shape.radiusX(finalRx);
        shape.radiusY(finalRy);
        shape.position({
            x: dx >= 0 ? startPos.x + finalRx : startPos.x - finalRx,
            y: dy >= 0 ? startPos.y + finalRy : startPos.y - finalRy,
        });
    }
}

export default EllipseStrategy