import canvasState from "../CanvasState";
import Konva from "konva";
import TextStrategy, { getTextNodeWrapper, hasTextNodeWrapper } from "../../Shape/Strategy/TextStrategy.js";

class SelectionHandler {

    constructor() {
        this.selectionStart = null;
        this.currentTextNode = null;
        this.isDragging = false;
        this.potentiallyADragStartPosition = null;
        this.draggedShape = null;
    }

    startSelection(e) {
        const clickedShape = e.target;

        if (clickedShape !== canvasState.stage) {
            if (clickedShape.hasName('shape')) {
                this.potentiallyADragStartPosition = canvasState.getTransformedPointerPosition();
                this.draggedShape = clickedShape;
                this.isDragging = false;
            }
            return;
        }

        if (!e.evt.shiftKey && !e.evt.ctrlKey && !e.evt.metaKey) {
            this.clearSelection();
        }
        const pos = canvasState.getTransformedPointerPosition();
        this.selectionStart = pos;
        canvasState.selectionRectangle.setAttrs({ x: pos.x, y: pos.y, width: 0, height: 0, visible: true });
    }

    updateSelection(e) {
        if (this.potentiallyADragStartPosition !== null && this.draggedShape !== null) {
            const currentPosition = canvasState.getTransformedPointerPosition();
            const horizontalDifference = Math.pow(currentPosition.x - this.potentiallyADragStartPosition.x, 2);
            const verticalDifference = Math.pow(currentPosition.y - this.potentiallyADragStartPosition.y, 2);
            const euclideanDistance = Math.sqrt(horizontalDifference + verticalDifference);

            if (euclideanDistance > 3 && !this.isDragging) {
                this.isDragging = true;
                const currentlySelected = canvasState.transformer.nodes();
                if (!currentlySelected.includes(this.draggedShape)) {
                    this.selectSingle(this.draggedShape);
                }
                this.draggedShape.startDrag();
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
        if (this.potentiallyADragStartPosition !== null && this.draggedShape !== null) {
            this.handleShapeClick(this.draggedShape, e.evt);
            this.draggedShape.draggable(false);
            this.potentiallyADragStartPosition = null;
            this.draggedShape = null;
            this.isDragging = false;
            return;
        }

        if (!canvasState.selectionRectangle.visible()) return;
        setTimeout(() => canvasState.selectionRectangle.visible(false));
        const box = canvasState.selectionRectangle.getClientRect();
        const selected = this.getShapesInBox(box);

        const metaPressed = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey;

        if (!metaPressed) {
            this.clearSelection();
        }

        if (selected.length === 0) {
            return;
        }

        let finalSelection = selected;
        if (metaPressed && canvasState.currentSelection) {
            finalSelection = canvasState.currentSelection.concat(selected);
        }

        canvasState.currentSelection = finalSelection;
        if (finalSelection.length >= 2) {
            this.selectMultiple(finalSelection);
        } else {
            this.selectSingle(finalSelection[0]);
        }
    }

    handleShapeClick(shape, nativeEvent) {
        const currentlySelected = canvasState.transformer.nodes();
        const metaPressed = nativeEvent.shiftKey || nativeEvent.ctrlKey || nativeEvent.metaKey;

        if (metaPressed) {
            const index = currentlySelected.indexOf(shape);
            if (index >= 0) {
                const newSelection = currentlySelected.filter(s => s !== shape);

                if (newSelection.length === 0) {
                    this.clearSelection();
                } else if (newSelection.length === 1) {
                    canvasState.currentSelection = newSelection;
                    this.selectSingle(newSelection[0]);
                } else {
                    canvasState.currentSelection = newSelection;
                    this.selectMultiple(newSelection);
                }
            } else {
                const newSelection = currentlySelected.concat(shape);
                canvasState.currentSelection = newSelection;

                if (newSelection.length === 1) {
                    this.selectSingle(newSelection[0]);
                } else {
                    this.selectMultiple(newSelection);
                }
            }
        } else if (!currentlySelected.includes(shape)) {
            this.clearSelection();
            this.selectSingle(shape);
        }
    }

    resetSelectedShapes() {
        if (!canvasState.currentSelection) return;
        if (canvasState.currentSelection) {
            canvasState.currentSelection.forEach(shape => shape.draggable(false));
        }
        canvasState.currentSelection = null;
    }


    clearSelection() {
        this.resetSelectedShapes();
        if (this.currentTextNode && hasTextNodeWrapper(this.currentTextNode)) {
            const wrapper = getTextNodeWrapper(this.currentTextNode);
            if (wrapper.hideLocalTransformer) {
                wrapper.hideLocalTransformer();
            }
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

            if (this.currentTextNode && this.currentTextNode !== shape && hasTextNodeWrapper(this.currentTextNode)) {
                getTextNodeWrapper(this.currentTextNode).hideLocalTransformer?.();
            }

            this.currentTextNode = shape;
            getTextNodeWrapper(shape).showLocalTransformer?.(true);
            canvasState.transformer.nodes([]);
            canvasState.currentSelectedGroup = null;
            canvasState.layer.batchDraw();
            return;
        }

        if (this.currentTextNode && hasTextNodeWrapper(this.currentTextNode)) {
            const wrapper = getTextNodeWrapper(this.currentTextNode);
            if (wrapper.hideLocalTransformer) {
                wrapper.hideLocalTransformer();
            }
        }
        this.currentTextNode = null;

        shape.draggable(true);
        shape.on("dragend", () => {
            canvasState.saveHistory();
        });
        canvasState.transformer.nodes([shape]);
        canvasState.currentSelectedGroup = null;
        canvasState.layer.batchDraw();
    }

    selectMultiple(selected) {
        if (this.currentTextNode && hasTextNodeWrapper(this.currentTextNode)) {
            getTextNodeWrapper(this.currentTextNode).hideLocalTransformer?.();
        }
        this.currentTextNode = null;


        selected.forEach(shape => {
            shape.draggable(true);

            shape.on("dragend", () => {
                canvasState.saveHistory();
            });
        });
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