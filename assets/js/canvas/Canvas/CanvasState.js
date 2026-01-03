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
        this.maxHistory = 5;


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

        const currentJson = this.stage.toJSON();
        this.redoStack.push(currentJson);

        this.history.pop();

        const previousState = this.history[this.history.length - 1];

        this.loadFromJSON(previousState);
    }

    redo() {
        if (this.redoStack.length === 0) return;

        const currentJson = this.stage.toJSON();
        this.history.push(currentJson);

        const nextState = this.redoStack.pop();

        this.loadFromJSON(nextState);
    }


    loadFromJSON(json) {
        const oldContainer = this.stage.container();
        const oldScale = this.scale;
        const oldPosition = {x: this.stage.x(), y: this.stage.y()};

        const selectedShapeIds = this.transformer
            ? this.transformer.nodes().map(node => node.id())
            : [];

        const newStage = Konva.Node.create(json, oldContainer);

        this.stage.destroy();
        this.stage = newStage;

        this.stage.scale({x: oldScale, y: oldScale});
        this.stage.position(oldPosition);

        this.layer = this.stage.findOne("#main-layer");
        this.layerUI = this.stage.findOne("#ui-layer");

        if (!this.layer) {
            this.layer = new Konva.Layer({id: "main-layer"});
            this.stage.add(this.layer);
        }

        if (!this.layerUI) {
            this.layerUI = new Konva.Layer({id: "ui-layer"});
            this.stage.add(this.layerUI);
        }

        if (this.transformer) {
            this.transformer.destroy();
            this.transformer = null;
        }

        if (window.eventManager) {
            window.eventManager.setStage(this.stage);
        }


        const removeLockedTransformers = (layer) => {
            layer.find('Transformer').forEach(tr => {
                let node = tr.nodes()[0];
                if (!node) return;

                let parent = node.getParent();
                let lockedParent = node.getAttr('locked') || false;

                while (parent) {
                    if (parent.getAttr && parent.getAttr('locked')) {
                        lockedParent = true;
                        break;
                    }
                    parent = parent.getParent();
                }

                if (lockedParent) {
                    tr.destroy();
                }
            });
        };

        removeLockedTransformers(this.layer);
        removeLockedTransformers(this.layerUI);


        this.transformer = new Konva.Transformer({
            name: 'global-transformer',
            keepRatio: false,
            anchorSize: 15,
            enabledAnchors: [
                "top-left", "top-right", "bottom-left", "bottom-right",
                "top-center", "bottom-center", "middle-left", "middle-right"
            ],
            boundBoxFunc: (oldBox, newBox) => {
                // Limite la taille minimale
                if (newBox.width < 5 || newBox.height < 5) {
                    return oldBox;
                }
                return newBox;
            }
        });

        this.layerUI.add(this.transformer);

        setTimeout(() => {
            if (selectedShapeIds.length > 0) {
                const newSelectedNodes = selectedShapeIds
                    .map(id => this.stage.findOne('#' + id))
                    .filter(node => node !== undefined && node !== null);

                if (newSelectedNodes.length > 0) {
                    this.transformer.nodes(newSelectedNodes);
                }
            }
        }, 10);

        this.selectionRectangle = this.stage.findOne('.selection-rect');

        this.stage.batchDraw();

        setTimeout(() => {
            this.reattachShapeEvents();
        }, 50);
    }






    reattachShapeEvents() {
        if (!this.layer) return;

        this.layer.getChildren().forEach(shape => {

        shape.on('click', (e) => {
            if (this.activeActionTool === 'select') {
                e.cancelBubble = true;

                // Ne jamais transformer un shape ou groupe locké
                let lockedParent = shape.getAttr('locked');
                let parent = shape.getParent();
                while (parent) {
                    if (parent.getAttr && parent.getAttr('locked')) {
                        lockedParent = true;
                        break;
                    }
                    parent = parent.getParent();
                }

                if (!lockedParent && this.transformer) {
                    this.transformer.nodes([shape]);
                    this.transformer.visible(true);
                }
            }
        });
        });
    }



}

const canvasState = new CanvasState();
export default canvasState;
