// Classe "singleton" qui représente l'etat du canvas
import Position from "../Geometry2D/Position";
import Konva from "konva";

class CanvasState {
    constructor() {
        this.stage = null;
        this.layer = null;
        this.layerUI = null;
        this.currentSelectedGroup = null;
        this.constraintType = null;

        // Outils de dessin
        this.activeShapeTool = null;
        this.strokeColor = '#000000';
        this.fillColor = '#5c6dff';
        /** Default font size (px) for new text and toolbar */
        this.textFontSize = 24;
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

        // Command History
        this.undoStack = [];
        this.redoStack = [];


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

    getTransformedBoundingBox(node) {
        const stage = canvasState.stage;
        const rect = node.getClientRect();
        return {
            x: (rect.x - stage.x()) / stage.scaleX(),
            y: (rect.y - stage.y()) / stage.scaleY(),
            width: rect.width / stage.scaleX(),
            height: rect.height / stage.scaleY()
        };
    }

        execute(command) {
            command.execute();
            this.undoStack.push(command);
            this.redoStack = []; // Clear redo stack on new action
            this.saveState();
        }

        undo() {
            if (this.undoStack.length === 0) return;

            const command = this.undoStack.pop();
            command.undo();
            this.redoStack.push(command);
            this.saveState();
        }

        redo() {
            if (this.redoStack.length === 0) return;

            const command = this.redoStack.pop();
            command.execute();
            this.undoStack.push(command);
            this.saveState();
        }

    saveState() {
        if (this.stage) {
            this.stage.fire('state:changed');
        }
    }

    resetState() {
        this.redoStack = [];
        this.undoStack = [];
    }
}

const canvasState = new CanvasState();
export default canvasState;
