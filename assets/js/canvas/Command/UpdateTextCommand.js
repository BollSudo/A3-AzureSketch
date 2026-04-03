import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import { syncKonvaTextHeightToContent } from "../Shape/utils/konvaTextLayout.js";

class UpdateTextCommand extends Command {
    constructor(textNode, previousText, nextText) {
        super();
        this.textNode = textNode;
        this.previousText = previousText;
        this.nextText = nextText;
    }

    execute() {
        this.textNode.text(this.nextText);
        syncKonvaTextHeightToContent(this.textNode);
        canvasState.layer.batchDraw();
    }

    undo() {
        this.textNode.text(this.previousText);
        syncKonvaTextHeightToContent(this.textNode);
        canvasState.layer.batchDraw();
    }
}

export default UpdateTextCommand;

