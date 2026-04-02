import canvasState from "../CanvasState";
import Konva from "konva";

class SelectionHandler {

    constructor() {
        this.selectionStart = null;
        this.currentTextNode = null;
        this.isDragging = false;
        this.potentiallyADragStartPosition = null;
        this.draggedShape = null;

        this.defaultAnchors = [
            "top-left", "top-right", "bottom-left", "bottom-right",
            "top-center", "bottom-center",
            "middle-left", "middle-right"
        ];
        this.textAnchors = [
            "top-left", "top-right", "bottom-left", "bottom-right",
            "middle-left", "middle-right",
            "bottom-center",
            "top-center"
        ];
    }

    startSelection(e) {
        const target = e.target;
        const clickedShape = this.resolveShapeTarget(target);

        const isTransformerHandle = () => {
            if (!target) return false;
            const parent = typeof target.getParent === 'function' ? target.getParent() : null;
            if (!parent) return false;
            if (parent.className === 'Transformer' || (typeof parent.getName === 'function' && parent.getName() === 'global-transformer')) {
                return true;
            }
            const grandParent = typeof parent.getParent === 'function' ? parent.getParent() : null;
            if (!grandParent) return false;
            return grandParent.className === 'Transformer' ||
                (typeof grandParent.getName === 'function' && grandParent.getName() === 'global-transformer');
        };

        if (isTransformerHandle()) {
            return;
        }

        if (clickedShape && clickedShape !== canvasState.stage) {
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

    resolveShapeTarget(node) {
        let current = node;
        while (current && current !== canvasState.stage) {
            if (typeof current.hasName === 'function' && current.hasName('shape')) {
                return current;
            }
            current = current.getParent ? current.getParent() : null;
        }
        return null;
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
        canvasState.transformer.nodes([]);
        canvasState.currentSelectedGroup = null;
        this.selectionStart = null;
        this.updateTransformerAnchors([]);
        canvasState.layer.batchDraw();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }

    selectSingle(shape) {
        shape.draggable(true);
        canvasState.transformer.nodes([shape]);
        canvasState.currentSelectedGroup = null;
        this.updateTransformerAnchors([shape]);
        canvasState.layer.batchDraw();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }

    selectMultiple(selected) {
        selected.forEach(shape => {
            shape.draggable(true);
        });
        canvasState.transformer.nodes(selected);
        canvasState.currentSelectedGroup = null;
        this.updateTransformerAnchors(selected);
        canvasState.layer.batchDraw();
        canvasState.stage?.fire("ui:refresh-font-toolbar");
    }

    updateTransformerAnchors(nodes) {
        if (!canvasState.transformer) return;
        if (!nodes || nodes.length === 0) {
            canvasState.transformer.enabledAnchors(this.defaultAnchors);
            if (canvasState.transformer.visible()) {
                canvasState.transformer.forceUpdate();
            }
            return;
        }
        const isTextOnly = nodes.every(node => node.getClassName && node.getClassName() === 'Text');
        canvasState.transformer.enabledAnchors(isTextOnly ? this.textAnchors : this.defaultAnchors);
        if (canvasState.transformer.visible()) {
            canvasState.transformer.forceUpdate();
        }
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