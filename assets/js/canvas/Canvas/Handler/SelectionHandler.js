import canvasState from "../CanvasState";
import Konva from "konva";
import TextStrategy from "../../Shape/Strategy/TextStrategy.js";

class SelectionHandler {

    constructor() {
        this.selectionStart = null;
        this.currentTextNode = null;
        this.isDragging = false;
        this.potentiallyADragStartPosition = null;
    }

    startSelection(e) {
        if (e.target !== canvasState.stage) {
            this.potentiallyADragStartPosition = canvasState.getTransformedPointerPosition();
            this.isDragging = false;
            return;
        }

        const pos = canvasState.getTransformedPointerPosition();
        this.selectionStart = pos;
        canvasState.selectionRectangle.setAttrs({ x: pos.x, y: pos.y, width: 0, height: 0, visible: true });
    }

    updateSelection(e) {
        if (this.potentiallyADragStartPosition !== null) {
            const currentPosition = canvasState.getTransformedPointerPosition();
            const horizontalDifference = Math.pow(currentPosition.x - this.potentiallyADragStartPosition.x, 2);
            const verticalDifference = Math.pow(currentPosition.y - this.potentiallyADragStartPosition.y, 2);
            const euclideanDistance = Math.sqrt(horizontalDifference + verticalDifference);

            if (euclideanDistance > 3) {
                this.isDragging = true;
            }
            return;
        }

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
        if (this.potentiallyADragStartPosition !== null) {
            if (!this.isDragging) {
                this.handleShapeClick(e);
            }
            this.potentiallyADragStartPosition = null;
            this.isDragging = false;
            return;
        }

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

    handleShapeClick(e) {
        const clickedShape = e.target;
        if (!clickedShape.hasName('shape')) {
            return;
        }

        if (clickedShape === canvasState.transformer || clickedShape === canvasState.selectionRectangle) {
            return;
        }

        this.clearSelection();
        this.selectSingle(clickedShape);

        e.cancelBubble = true;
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
        if (this.currentTextNode?._hideLocalTransformer) {
            this.currentTextNode._hideLocalTransformer();
        }
        this.currentTextNode = null;
        canvasState.transformer.nodes([]);
        canvasState.currentSelectedGroup = null;
        this.selectionStart = null;
        canvasState.layer.batchDraw();
    }

    selectSingle(shape) {
        if (shape.getClassName && shape.getClassName() === 'Text') {
            TextStrategy.attachToTextNode(shape, false);

            if (this.currentTextNode && this.currentTextNode !== shape) {
                this.currentTextNode._hideLocalTransformer?.();
            }

            this.currentTextNode = shape;
            shape._showLocalTransformer?.(true);
            canvasState.transformer.nodes([]);
            canvasState.currentSelectedGroup = null;
            canvasState.layer.batchDraw();
            return;
        }

        if (this.currentTextNode?._hideLocalTransformer) {
            this.currentTextNode._hideLocalTransformer();
        }
        this.currentTextNode = null;

        shape.draggable(true);
        canvasState.transformer.nodes([shape]);
        canvasState.currentSelectedGroup = null;
        canvasState.layer.batchDraw();
    }

    selectMultiple(selected) {
        if (this.currentTextNode?._hideLocalTransformer) {
            this.currentTextNode._hideLocalTransformer();
        }
        this.currentTextNode = null;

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