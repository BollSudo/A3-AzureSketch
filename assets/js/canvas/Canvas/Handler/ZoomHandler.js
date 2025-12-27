import canvasState from "../CanvasState";
import Position from "../../Geometry2D/Position";

class ZoomHandler {
    constructor(scaleStep = 1.05) {
        this.scaleStep = scaleStep;
    }

    applyZoom(factor, pointer = null) {
        const stage = canvasState.stage;
        const oldScale = stage.scaleX();
        const newScale = oldScale * factor;

        if (!pointer) {
            const container = stage.container();
            pointer = {
                x: container.clientWidth / 2,
                y: container.clientHeight / 2
            };
        }

        const mousePointTo = new Position(
            (pointer.x - stage.x()) / oldScale,
            (pointer.y - stage.y()) / oldScale
        );

        stage.scale({ x: newScale, y: newScale });
        canvasState.scale = newScale;

        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale
        };

        stage.position(newPos);
        stage.batchDraw();
    }

    zoomOnWheel(e) {
        e.evt.preventDefault();
        const factor = e.evt.deltaY > 0 ? 1 / this.scaleStep : this.scaleStep;
        const pointer = canvasState.stage.getPointerPosition();
        this.applyZoom(factor, pointer);
    }

    zoomIn() {
        const pointer = canvasState.stage.getPointerPosition();
        this.applyZoom(this.scaleStep, pointer);
    }

    zoomOut() {
        const pointer = canvasState.stage.getPointerPosition();
        this.applyZoom(1 / this.scaleStep, pointer);
    }

    resetZoom() {
        const stage = canvasState.stage;
        stage.scale({ x: 1, y: 1 });
        canvasState.scale = 1;
        stage.position({ x: 0, y: 0 });
        stage.batchDraw();
    }
}

export default ZoomHandler;