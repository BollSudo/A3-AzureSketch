import canvasState from "../CanvasState.js";
import ShapeFactory from "../../Shape/ShapeFactory.js";

import AddShapeCommand from "../../Command/AddShapeCommand";

class DrawingHandler {
    constructor() {
    }

    startDrawing(e) {
        canvasState.isDrawing = true;
        canvasState.startPosition = canvasState.getTransformedPointerPosition();
        const shapeFactory = new ShapeFactory();
        canvasState.currentShape = shapeFactory.createShape(canvasState.activeShapeTool, canvasState.startPosition, {});
    }

    updateDrawing(e) {
        if (!canvasState.currentShape.getLayer()) {
            canvasState.layer.add(canvasState.currentShape);
        }
        const currentPos = canvasState.getTransformedPointerPosition();
        const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
        if (!ShapeStrategyClass) return;
        new ShapeStrategyClass().update(canvasState.currentShape, canvasState.startPosition, currentPos);
        canvasState.layer.batchDraw();
    }

    finishDrawing(e) {
        if (!canvasState.isDrawing) return;
        canvasState.isDrawing = false;
        canvasState.currentShape.remove();
        canvasState.execute(new AddShapeCommand(canvasState.currentShape));
        canvasState.currentShape = null;
    }
}

export default DrawingHandler;