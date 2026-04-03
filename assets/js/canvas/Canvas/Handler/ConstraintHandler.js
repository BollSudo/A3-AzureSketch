import canvasState from "../CanvasState.js";
import constraintManager from "../../Constraint/ConstraintManager";
import ShapeFactory from "../../Shape/ShapeFactory.js";
import AddConstraintCommand from "../../Command/AddConstraintCommand";
import {CompositeConstraintType} from "../../Constraint/Enums/ConstraintType";
import ToolType from "../../Tool/ToolType";
import constraintVisualizer from "../../Constraint/ConstraintVisualizer";

class ConstraintHandler {
    constructor() {
        this.highlightShapes = [];
        this.currentSelectedShapes = [];
        this.constraintManager = constraintManager;
        this.shapeFactory = new ShapeFactory();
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

        if (selectedShapes.length < 2) {
            selectedShapes.push(shape);
        }

        this.updateHighlights();
    }

    applyConstraint() {
        const constraintType = canvasState.constraintType;
        const shapes = this.currentSelectedShapes;

        if (!constraintType) {
            console.error('No constraint type selected');
            return;
        }
        if (shapes.length < 2) {
            console.error('No source or target node selected');
            return;
        }

        if (constraintType in CompositeConstraintType) {
            for (const containedType of CompositeConstraintType[constraintType]) {
                canvasState.execute(new AddConstraintCommand(containedType, shapes));
            }
        } else {
            canvasState.execute(new AddConstraintCommand(constraintType, shapes));
        }
    }

    handleMouseClick(e) {
        let shape = e.target;
        while (shape && shape.getAttr('name') !== 'shape') {
            if (shape === canvasState.stage) {
                shape = null;
                break;
            }
            shape = shape.getParent();
        }

        if (!shape) return;

        this.selectShapesToApplyConstraint(shape);
        if (this.currentSelectedShapes.length === 2) {
            this.applyConstraint();
            this.deselectAllShapes();
        }
    }

    /**
     * Toggles the constraint panel for a given shape.
     * @param shape
     */
    togglePanel(shape) {
        const isShape = shape.hasName('shape');
        if (canvasState.activeActionTool === ToolType.SELECT && constraintVisualizer.enabled && isShape) {
            constraintManager.panel.show(shape.id());
        } else {
            constraintManager.panel.hide();
        }
    }
}

export default ConstraintHandler;
