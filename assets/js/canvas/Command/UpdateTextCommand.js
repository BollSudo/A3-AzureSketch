import Command from "./Command";
import canvasState from "../Canvas/CanvasState";

class UpdateTextCommand extends Command {
    constructor(textNode, previousText, nextText) {
        super();
        this.textNode = textNode;
        this.previousText = previousText;
        this.nextText = nextText;
    }

    execute() {
        this.textNode.text(this.nextText);
        canvasState.layer.batchDraw();
    }

    undo() {
        this.textNode.text(this.previousText);
        canvasState.layer.batchDraw();
    }
}

export default UpdateTextCommand;

