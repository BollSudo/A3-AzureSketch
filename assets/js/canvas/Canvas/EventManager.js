import canvasState from "./CanvasState.js";
import ShapeFactory from "../Shape/ShapeFactory.js";
import Position from "../Geometry2D/Position.js";

// Classe responsable de la gestion des événements sur le canvas
class EventManager {
    constructor() {
        const stage = canvasState.stage;
        const layer = canvasState.layer;

        // Zoom
        stage.on('wheel', (e) => {
            e.evt.preventDefault();
            const oldScale = stage.scaleX();
            const pointer = stage.getPointerPosition();
            const scaleBy = 1.05;
            const zoom = e.evt.deltaY > 0 ? 1 / scaleBy : scaleBy;
            const newScale = oldScale * zoom;
            const mousePointTo = new Position(
                (pointer.x - stage.x()) / oldScale,
                (pointer.y - stage.y()) / oldScale
            )
            stage.scale({ x: newScale, y: newScale });
            canvasState.scale = newScale;

            const newPos = {
                x: pointer.x - mousePointTo.x * newScale,
                y: pointer.y - mousePointTo.y * newScale,
            };

            stage.position(newPos);
            stage.batchDraw();
        });

        stage.on('mousedown', (e) => {
            if (canvasState.activeShapeTool === null) return;

            // Creation de la forme
            canvasState.isDrawing = true;
            canvasState.startPosition = this.getTransformedPointer();
            const shapeFactory = new ShapeFactory();
            canvasState.currentShape = shapeFactory.createShape(canvasState.activeShapeTool, canvasState.startPosition, {});
            layer.add(canvasState.currentShape);
        });

        stage.on('mousemove', (e) => {
            if (!canvasState.isDrawing) return;

            // Maj de la forme
            const currentPoistion = this.getTransformedPointer();
            const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
            if (!ShapeStrategyClass) return;
            const shapeStrategy = new ShapeStrategyClass();
            shapeStrategy.update(canvasState.currentShape, canvasState.startPosition, currentPoistion);
            layer.batchDraw();
        });

        stage.on('mouseup', () => {
            if (canvasState.isDrawing) {
                // Ajout des listeners à la forme dessinée
                const shape = canvasState.currentShape;
                shape.on("mousedown", () => {
                    if (canvasState.activeShapeTool === null)
                        shape.draggable(true);
                })
                shape.on("mouseup", () => shape.draggable(false));
            }
            canvasState.isDrawing = false;
        });
    }

    // Retourne la position du pointeur transformé par l'echelle
    getTransformedPointer() {
        const stage = canvasState.stage;
        const pointer = stage.getPointerPosition();
        return new Position(
            (pointer.x - stage.x()) / stage.scaleX(),
            (pointer.y - stage.y()) / stage.scaleY()
        );
    }
}

export default EventManager