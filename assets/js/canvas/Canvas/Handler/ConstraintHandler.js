import canvasState from "../CanvasState.js";

class ConstraintHandler {
    constructor() {
        this.highlightShapes = [];
        this.currentSelectedShapes = [];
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
        console.log('Applying constraint...');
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