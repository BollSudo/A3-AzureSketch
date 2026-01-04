import canvasState from "../CanvasState.js";
import constraintManager from "../../Constraint/ConstraintManager";
import ShapeFactory from "../../Shape/ShapeFactory.js";
import ShapeType from "../../Shape/ShapeType.js";
import ConstraintType from "../../Constraint/Enums/ConstraintType.js";
import Position from "../../Geometry2D/Position.js";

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

        if (constraintType === ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR) {
            const [shapeOne, shapeTwo] = shapes;
            const line = this.shapeFactory.createShape(ShapeType.LINE, new Position(0, 0),
                { points: [0, 0, 0, 0], name: "connector-line" });
            const connectorId = 'connector-' + line.id();
            line.id(connectorId);
            if (this.constraintManager.addConstraint(constraintType, [shapeOne, shapeTwo, line])) {
                canvasState.layer.add(line);
                line.moveToBottom();
                canvasState.layer.batchDraw();
                shapes[0].fire("constraint-apply", { constraintType: constraintType, shapes: shapes });
            } else {
                console.error('Failed to add constraint');
            }
        } else {
            if(this.constraintManager.addConstraint(constraintType, shapes)) {
                shapes[0].fire("constraint-apply", { constraintType: constraintType, shapes: shapes });
            } else {
                console.error('Failed to add constraint');
            }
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
