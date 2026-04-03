import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import { refreshEditingTextAppearance } from "../shapeColorSync.js";

class SetShapesFillCommand extends Command {
    /**
     * @param {{ node: import("konva").Node, fill: string }[]} snapshotBefore
     * @param {string} nextFill
     * @param {string} previousDefaultFill
     */
    constructor(snapshotBefore, nextFill, previousDefaultFill) {
        super();
        this.snapshot = snapshotBefore;
        this.nextFill = nextFill;
        this.previousDefaultFill = previousDefaultFill;
    }

    execute() {
        this.snapshot.forEach(({ node }) => {
            if (node.getStage?.()) node.fill(this.nextFill);
        });
        canvasState.fillColor = this.nextFill;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        refreshEditingTextAppearance();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }

    undo() {
        this.snapshot.forEach(({ node, fill }) => {
            if (node.getStage?.()) node.fill(fill);
        });
        canvasState.fillColor = this.previousDefaultFill;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        refreshEditingTextAppearance();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }
}

export default SetShapesFillCommand;
