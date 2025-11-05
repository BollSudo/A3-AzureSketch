import canvasState from "../CanvasState.js";
import ShapeFactory from "../../Shape/ShapeFactory.js";

class DrawingHandler {
    constructor() {
    }

    startDrawing(e) {
        canvasState.isDrawing = true;
        canvasState.startPosition = canvasState.getTransformedPointerPosition();
        const shapeFactory = new ShapeFactory();
        canvasState.currentShape = shapeFactory.createShape(canvasState.activeShapeTool, canvasState.startPosition, {});
        canvasState.currentShape.name('shape');
        canvasState.currentShape.draggable(true);
        canvasState.layer.add(canvasState.currentShape);
    }

    updateDrawing(e) {
        const currentPos = canvasState.getTransformedPointerPosition();
        const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
        if (!ShapeStrategyClass) return;
        new ShapeStrategyClass().update(canvasState.currentShape, canvasState.startPosition, currentPos);
        canvasState.layer.batchDraw();
    }

    finishDrawing(e) {
        canvasState.isDrawing = false;
    }
}

export default DrawingHandler;