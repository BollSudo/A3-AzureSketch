import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";

class AddShapeCommand extends Command {
    constructor(shape) {
        super();
        this.shape = shape;
    }

    execute() {
        canvasState.layer.add(this.shape);
    }

    undo() {
        this.shape.remove();
        canvasState.transformer.nodes([]);
    }
}

export default AddShapeCommand;
