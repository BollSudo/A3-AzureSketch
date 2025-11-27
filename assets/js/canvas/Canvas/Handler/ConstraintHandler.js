import canvasState from "../CanvasState.js";
import constraintManager from "../../Constraint/ConstraintManager";

class ConstraintHandler {
    constructor() {
        this.highlightShapes = [];
        this.currentSelectedShapes = [];
        this.constraintManager = constraintManager;
    }

    hightlightShape(shape) {
        const box = canvasState.getTransformedBoundingBox(shape);
        const highlight = new Konva.Rect({
            x: box.x,
            y: box.y,
            width: box.width,
            height: box.height,
            stroke: 'red',
            strokeWidth: 4,
            dash: [4, 4],
            listening: false,
        });

        canvasState.layerUI.add(highlight);
        highlight.moveToTop();
        this.highlightShapes.push(highlight);
        canvasState.layerUI.batchDraw();
    }

    updateHighlights() {
        this.highlightShapes.forEach(h => h.destroy());
        this.highlightShapes = [];
        this.currentSelectedShapes.forEach(shape => {
            this.hightlightShape(shape);
        });
        canvasState.layerUI.batchDraw();
    }

    deselectShape(shape) {
        this.currentSelectedShapes = this.currentSelectedShapes.filter(s => s !== shape);
        this.updateHighlights();
    }

    deselectAllShapes() {
        this.currentSelectedShapes = [];
        this.updateHighlights();
    }

    resetTool() {
        this.deselectAllShapes();
        canvasState.constraintType = null;
    }

    selectShapesToApplyConstraint(shape) {
        const selectedShapes = this.currentSelectedShapes;
        if (selectedShapes.includes(shape)) {
            this.deselectShape(shape);
            return;
        }

        // TODO: multiple selection ?
        if (selectedShapes.length < 2) {
            selectedShapes.push(shape);
        } else {
            // TODO: multiple selection ?
            // selectedShapes.shift();
            // selectedShapes.push(shape);
        }

        this.updateHighlights();
    }

    applyConstraint() {
        const constraintType = canvasState.constraintType;
        const shapeOne = this?.currentSelectedShapes[0];
        const shapeTwo = this?.currentSelectedShapes[1];

        if (!constraintType) {
            console.error('No constraint type selected');
            return;
        }
        if (!shapeOne || !shapeTwo) {
            console.error('No source or target node selected');
            return;
        }

        if(this.constraintManager.addConstraint(constraintType, shapeOne, shapeTwo)) {
            shapeOne.fire("constraint-apply", { constraintType: constraintType, shapeOne: shapeOne, shapeTwo: shapeTwo });
        } else {
            console.error('Failed to add constraint');
        }
    }

    handleMouseClick(e) {
        const shape = e.target;
        if (shape.getAttr('name') !== 'shape') return;
        this.selectShapesToApplyConstraint(shape);
        if (this.currentSelectedShapes.length === 2) {
            this.applyConstraint();
            this.deselectAllShapes();
        }
    }
}

export default ConstraintHandler;