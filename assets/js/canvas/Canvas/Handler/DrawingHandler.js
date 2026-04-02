import canvasState from "../CanvasState.js";
import ShapeFactory from "../../Shape/ShapeFactory.js";
import ShapeType from "../../Shape/ShapeType.js";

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
        const shiftKey = e.evt?.shiftKey ?? false;
        const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
        if (!ShapeStrategyClass) return;
        new ShapeStrategyClass().update(canvasState.currentShape, canvasState.startPosition, currentPos, shiftKey);
    }

    finishDrawing(e) {
        if (!canvasState.isDrawing) return;
        canvasState.isDrawing = false;
        const wasTextTool = canvasState.activeShapeTool === ShapeType.TEXT;
        canvasState.currentShape.remove();
        canvasState.execute(new AddShapeCommand(canvasState.currentShape));
        canvasState.currentShape = null;
        if (wasTextTool) {
            canvasState.stage?.fire('ui:select-tool-after-text');
        }
    }
}

export default DrawingHandler;