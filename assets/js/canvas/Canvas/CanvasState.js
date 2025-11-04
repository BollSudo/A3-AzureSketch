// Classe "singleton" qui représente l'etat du canvas
class CanvasState {
    constructor() {
        this.stage = null;
        this.layer = null;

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

        // Echelle
        this.scale = 1;

        // Historique TODO
        this.history = [];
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
}

const canvasState = new CanvasState();
export default canvasState;