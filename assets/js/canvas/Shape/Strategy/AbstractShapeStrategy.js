import canvasState from "../../Canvas/CanvasState";
import { v4 as uuidv4 } from 'uuid';

class AbstractShapeStrategy {
    constructor() {
        if(this.constructor === AbstractShapeStrategy) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
        this.commonOptions = {
            id: uuidv4(),
            fill: canvasState.fillColor,
            stroke: canvasState.strokeColor,
            strokeWidth: canvasState.strokeWidth,
            name: 'shape',
        };
    }

    /**
     *
     * @param position
     * @param options
     * @returns {Shape|Group}
     */
    create(position, options = {}) {
        throw new Error("Not implemented");
    }

    update(shape, startPos, currentPos) {
        throw new Error("Not implemented");
    }
}

export default AbstractShapeStrategy;