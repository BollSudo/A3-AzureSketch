import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import TextStrategy, { getTextMetrics, getTextNodeWrapper } from "../Shape/Strategy/TextStrategy.js";
import { syncKonvaTextHeightToContent } from "../Shape/utils/konvaTextLayout.js";

function refreshTextNodeFontMetrics(textNode) {
    syncKonvaTextHeightToContent(textNode);
    const w = getTextNodeWrapper(textNode);
    const inst = w.localTransformer?._textTransformerInstance;
    if (inst && typeof inst.refreshBaseMetricsFromNode === "function") {
        inst.refreshBaseMetricsFromNode();
    }
}

function refreshEditingOverlayIfNeeded() {
    const w = TextStrategy.currentEditingWrapper;
    if (!w?.isEditing || !w.textNode) return;
    syncKonvaTextHeightToContent(w.textNode);
    const inst = w.localTransformer?._textTransformerInstance;
    inst?.refreshBaseMetricsFromNode?.();
    w.updateTextareaPosition?.();
    if (w.activeTextarea) {
        const m = getTextMetrics(w.textNode);
        w.activeTextarea.style.fontSize = `${m.screenFontSize}px`;
    }
    canvasState.layer.batchDraw();
}

class SetTextFontSizeCommand extends Command {
    /**
     * @param {import("konva").Text[]} textTargets
     * @param {number} nextSize
     * @param {number} previousDefault
     */
    constructor(textTargets, nextSize, previousDefault) {
        super();
        this.targets = (textTargets || []).filter(
            (n) => n.getClassName && n.getClassName() === "Text"
        );
        this.snapshot = this.targets.map((n) => ({ node: n, size: n.fontSize() }));
        this.nextSize = nextSize;
        this.previousDefault = previousDefault;
    }

    execute() {
        this.targets.forEach((n) => {
            n.fontSize(this.nextSize);
            refreshTextNodeFontMetrics(n);
        });
        canvasState.textFontSize = this.nextSize;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        refreshEditingOverlayIfNeeded();
    }

    undo() {
        this.snapshot.forEach(({ node, size }) => {
            if (node.getStage && node.getStage()) {
                node.fontSize(size);
                refreshTextNodeFontMetrics(node);
            }
        });
        canvasState.textFontSize = this.previousDefault;
        canvasState.layer.batchDraw();
        canvasState.transformer?.forceUpdate?.();
        refreshEditingOverlayIfNeeded();
    }
}

export default SetTextFontSizeCommand;
