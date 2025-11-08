import canvasState from "../CanvasState";
import Konva from "konva";
import {UNLOCK_SVG} from "../constants/svg";

class SelectionHandler {

    constructor() {
        this.selectionStart = null;
    }

    startSelection(e) {
        if (e.target !== canvasState.stage) return;
        const pos = canvasState.getTransformedPointerPosition();
        this.selectionStart = pos;
        canvasState.selectionRectangle.setAttrs({ x: pos.x, y: pos.y, width: 0, height: 0, visible: true });
    }

    updateSelection(e) {
        if ((!canvasState.selectionRectangle.visible()) || this.selectionStart === null) return;
        const pos = canvasState.getTransformedPointerPosition();
        const { x: x1, y: y1 } = this.selectionStart;
        const x2 = pos.x;
        const y2 = pos.y;
        canvasState.selectionRectangle.setAttrs({
            x: Math.min(x1, x2),
            y: Math.min(y1, y2),
            width: Math.abs(x2-x1),
            height: Math.abs(y2-y1)
        });

    }

    finishSelection(e) {
        if (!canvasState.selectionRectangle.visible()) return;
        setTimeout(() => canvasState.selectionRectangle.visible(false));
        const box = canvasState.selectionRectangle.getClientRect();
        const selected = this.getShapesInBox(box);

        this.clearSelection();
        if (selected.length === 0) {
            return;
        }

        canvasState.currentSelection = selected;
        if (selected.length > 1) {
            this.selectMultiple(selected);
        } else {
            this.selectSingle(selected[0]);
        }
    }

    resetSelectedShapes() {
        if (!canvasState.currentSelection) return;
        for (const shape of canvasState.currentSelection) {
            shape.draggable(false);
        }
        canvasState.currentSelection = null;
    }


    clearSelection() {
        this.resetSelectedShapes();
        canvasState.transformer.nodes([]);
        canvasState.currentSelectedGroup = null;
        this.selectionStart = null;
        canvasState.lockIcon.visible(false);
        canvasState.layer.batchDraw();
    }

    selectSingle(shape) {
        shape.draggable(true);
        canvasState.transformer.nodes([shape]);
        canvasState.currentSelectedGroup = null;
        canvasState.lockIcon.visible(false);
        canvasState.layer.batchDraw();
    }

    selectMultiple(selected) {
        selected.forEach(shape => shape.draggable(true));
        canvasState.transformer.nodes(selected);
        canvasState.currentSelectedGroup = null;

        // update lock icon
        const transformer = canvasState.transformer;
        const lockIcon = canvasState.lockIcon;
        const trRect = transformer.getClientRect();

        lockIcon.visible(true);
        lockIcon.position({ x: trRect.x + trRect.width + 15, y: trRect.y - 30 });
        lockIcon.moveToTop();
        lockIcon.fill('#FFD700');
        lockIcon.data(UNLOCK_SVG);

        canvasState.layer.batchDraw();
    }


    getSelectableShapes() {
        return canvasState.stage.find('.shape').filter(shape => {
            let parent = shape.getParent();
            while (parent) {
                if (parent.getAttr && parent.getAttr('locked')) return false;
                parent = parent.getParent();
            }
            return true;
        });
    }

    getShapesInBox(box) {
        const shapes = this.getSelectableShapes();
        return shapes.filter(shape => Konva.Util.haveIntersection(box, shape.getClientRect()));
    }

}

export default SelectionHandler