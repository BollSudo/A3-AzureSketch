// Classe "singleton" qui représente l'etat du canvas
import Position from "../Geometry2D/Position";
import Konva from "konva";

class CanvasState {
    constructor() {
        this.stage = null;
        this.layer = null;
        this.layerUI = null;


        // Outils de dessin
        this.activeShapeTool = null;
        this.strokeColor = '#000000';
        this.fillColor = '#5c6dff';
        this.strokeWidth = 2;
        this.opacity = 1;

        // Etat de dessin
        this.isDrawing = false;
        this.isTransforming = false;
        this.startPosition = null;
        this.currentShape = null;

        // Outils de selection, navigation
        this.selectedShapeId = null;
        this.isNavigating = false;
        this.activeActionTool = null;
        this.currentSelection = null;

        // Echelle
        this.scale = 1;

        // Historique
        this.history = [];
        this.redoStack = [];
        this.maxHistory = 100000;


        // Outils de collaboration
        this.userId = null;
        this.remoteUsers = [];
        this.isSyncing = false;

        // Outils de selection (SELECT tool)
        this.transformer = null;
        this.selectionRectangle = null;

        // Menu contextuel
        this.contextMenu = null;

        // Copier coller
        this.clipboard = [];
    }

    // Retourne la position du pointeur transformé par l'echelle
    getTransformedPointerPosition() {
        const stage = canvasState.stage;
        const pointer = stage.getPointerPosition();
        return new Position(
            (pointer.x - stage.x()) / stage.scaleX(),
            (pointer.y - stage.y()) / stage.scaleY()
        );
    }

    saveHistory() {
        if (!this.stage) return;

        const json = this.stage.toJSON();
        this.history.push(json);

        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }

    undo() {
        if (this.history.length <= 1) return;

        const current = this.stage.toJSON();
        this.redoStack.push(current);

        const previous = this.history[this.history.length - 2];
        this.history.pop();

        this.loadFromJSON(previous);
    }

    redo() {
        if (this.redoStack.length === 0) return;

        const next = this.redoStack.pop();
        const current = this.stage.toJSON();
        this.history.push(current);

        this.loadFromJSON(next);
    }
}

const canvasState = new CanvasState();
export default canvasState;