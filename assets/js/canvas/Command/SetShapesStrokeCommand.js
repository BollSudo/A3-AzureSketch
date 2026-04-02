import Command from "./Command";
import canvasState from "../Canvas/CanvasState";

class SetShapesStrokeCommand extends Command {
    /**
     * @param {{ node: import("konva").Node, stroke: string, strokeWidth: number, strokeEnabled: boolean }[]} snapshotBefore
     * @param {string} nextStroke
     * @param {string} previousDefaultStroke
     */
    constructor(snapshotBefore, nextStroke, previousDefaultStroke) {
        super();
        this.snapshot = snapshotBefore;
        this.nextStroke = nextStroke;
        this.previousDefaultStroke = previousDefaultStroke;
    }

    execute() {
        this.snapshot.forEach(({ node }) => {
            if (!node.getStage?.()) return;
            node.stroke(this.nextStroke);
            if (node.getClassName?.() === "Text") {
                if (node.strokeWidth() === 0) {
                    node.strokeWidth(1);
                }
                if (typeof node.strokeEnabled === "function") {
                    node.strokeEnabled(true);
                }
            }
        });
        canvasState.strokeColor = this.nextStroke;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }

    undo() {
        this.snapshot.forEach(({ node, stroke, strokeWidth, strokeEnabled }) => {
            if (!node.getStage?.()) return;
            node.stroke(stroke);
            node.strokeWidth(strokeWidth);
            if (typeof node.strokeEnabled === "function") {
                node.strokeEnabled(strokeEnabled);
            }
        });
        canvasState.strokeColor = this.previousDefaultStroke;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }
}

export default SetShapesStrokeCommand;
