import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import CustomText from "../CustomText.js";

class TextStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        return new CustomText({
            x: position.x,
            y: position.y,
            width: 5,
            height: 5,
            ...this.commonOptions,
            ...options
        });
    }

    update(shape, startPos, currPos) {
        const dx = currPos.x - startPos.x;
        const dy = currPos.y - startPos.y;
        const width = Math.max(Math.abs(dx), 5);
        const height= Math.max(Math.abs(dy), 5);

        shape.width(width);
        shape.height(height);

        if (dx < 0) {
            shape.x(startPos.x + dx);
        }
        if (dy < 0) {
            shape.y(startPos.y + dy);
        }
    }
}

export default TextStrategy;
