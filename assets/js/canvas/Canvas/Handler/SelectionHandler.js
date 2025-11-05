import canvasState from "../CanvasState";
import Konva from "konva";
import {UNLOCK_SVG} from "../constants/svg";

class SelectionHandler {

    constructor() {
    }

    startSelection(e) {
        if (e.target !== canvasState.stage) return;
        const pos = canvasState.getTransformedPointerPosition();
        canvasState.selectionRectangle.setAttrs({ x: pos.x, y: pos.y, width: 0, height: 0, visible: true });
    }

    updateSelection(e) {
        if (!canvasState.selectionRectangle.visible()) return;
        const pos = canvasState.getTransformedPointerPosition();
        const x1 = canvasState.selectionRectangle.getAttr('x');
        const y1 = canvasState.selectionRectangle.getAttr('y');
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

        if (selected.length === 0) {
            this.clearSelection();
            return;
        }

        if (selected.length > 1) {
            this.selectMultiple(selected);
        } else {
            this.selectSingle(selected[0]);
        }
    }


    clearSelection() {
        canvasState.transformer.nodes([]);
        canvasState.currentSelectedGroup = null;
        canvasState.layer.batchDraw();
    }

    selectSingle(shape) {
        shape.draggable(true);
        canvasState.transformer.nodes([shape]);
        canvasState.currentSelectedGroup = null;
        canvasState.layer.batchDraw();
    }

    selectMultiple(selected) {
        selected.forEach(shape => shape.draggable(true));
        canvasState.transformer.nodes(selected);
        canvasState.currentSelectedGroup = null;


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