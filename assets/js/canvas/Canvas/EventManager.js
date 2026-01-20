import canvasState from "./CanvasState.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import ContextMenuManager from '../ContextMenu/ContextMenuManager.js';
import DrawingHandler from "./Handler/DrawingHandler";
import SelectionHandler from "./Handler/SelectionHandler";
import DeletionHandler from "./Handler/DeletionHandler";
import ZoomHandler from "./Handler/ZoomHandler";
import ConstraintHandler from "./Handler/ConstraintHandler";


class EventManager {
    constructor() {
        this.stage = canvasState.stage;

        this.selectionHandler = new SelectionHandler();
        this.drawingHandler = new DrawingHandler();
        this.deletionHandler = new DeletionHandler();
        this.zoomHandler = new ZoomHandler();
        this.constraintHandler = new ConstraintHandler();
        canvasState.contextMenu = new ContextMenuManager();
        // TODO ContextMenuHandler (séparation of menu création and event handling)

        this.attachEvents();
    }

    setStage(newStage) {

        // Détache les anciens événements
        if (this.stage) {
            this.stage.off();
        }

        this.stage = newStage;
        canvasState.stage = newStage;

        this.attachEvents();


    }



    attachEvents() {
        this.stage.on('click', (e) => this.handleMouseClick(e));
        // this.stage.on('dragstart', (e) => this.handleDragStart(e));
        // this.stage.on('dragmove', (e) => this.handleDragMove(e));
        // this.stage.on('transformstart', (e) => this.handleTransformStart(e));
        // this.stage.on('transformend', (e) => this.handleTransformEnd(e));
        // this.stage.on('transform', (e) => this.handleTransform(e));
        // this.stage.on('dblclick', (e) => this.handleDoubleClick(e));
        this.stage.on('contextmenu', (e) => this.handleContextMenu(e));
        this.stage.on('wheel', (e) => this.handleWheel(e));
        this.stage.on('mousedown', (e) => this.handleMouseDown(e));
        this.stage.on('mousemove', (e) => this.handleMouseMove(e));
        this.stage.on('mouseup', (e) => this.handleMouseUp(e));
        this.stage.on('dragend', (e) => this.handleDragEnd(e));


        //custom
        this.stage.on('toolchange', (e) => this.handleToolChange(e));
    }

    handleToolChange(e) {
        this.resetSelection();
        // this.selectionHandler.clearSelection();
        // this.constraintHandler.resetTool();
    }


    handleWheel(e) {
        this.zoomHandler.zoomOnWheel(e);
    }

    handleMouseDown(e) {
        if (e.evt.button === 2) {
            return;
        }

        let node = e.target;
        let lockedGroup = null;

        while (node && node !== this.stage) {
            if (node.name() === 'locked-group' && node.getAttr('locked') === true) {
                lockedGroup = node;
                break;
            }
            node = node.getParent();
        }

        if (lockedGroup) {
            e.cancelBubble = true;
            canvasState.transformer.nodes([]);

            return;
        }

        if (canvasState.activeShapeTool) {
            this.drawingHandler.startDrawing(e);
            return;
        }

        if (canvasState.activeActionTool === ToolType.SELECT) {
            this.selectionHandler.startSelection(e);
        }
    }
    handleMouseMove(e) {
        // Cas creation de forme en cours...
        if (canvasState.isDrawing) {
            this.drawingHandler.updateDrawing(e)
            return;
        }

        // Cas selection avec rectangle de selection en cours...
        if (canvasState.activeActionTool === ToolType.SELECT) {
            this.selectionHandler.updateSelection(e);
        }
    }

    handleMouseUp(e) {
        if (canvasState.isDrawing) {
            this.drawingHandler.finishDrawing(e);
            return;
        }

        // Gestion de la selection avec le rectangle selection, quand cela a abouti
        if (canvasState.activeActionTool === ToolType.SELECT) {
            this.selectionHandler.finishSelection(e);
        }
    }

    handleMouseClick(e) {
        let node = e.target;
        while (node) {
            if (node.getAttr && node.getAttr("locked")) {
                e.cancelBubble = true;
                return;
            }
            node = node.getParent();
        }

        const selectedNodes = canvasState.transformer.nodes();
        if (selectedNodes.includes(e.target)) {
            e.cancelBubble = true;
            return;
        }

        if (canvasState.activeActionTool === ToolType.CONSTRAINT) {
            this.constraintHandler.handleMouseClick(e);
            return;
        }

        if (canvasState.activeActionTool === ToolType.DELETE) {
            this.deletionHandler.delete(e)
        }
    }


    handleContextMenu(e) {
        e.evt.preventDefault();
        const pointerPosition = canvasState.stage.getPointerPosition();
        const container = canvasState.stage.container();
        const containerRect = container.getBoundingClientRect();
        const menuPosition = new Position(
            containerRect.left + pointerPosition.x,
            containerRect.top + pointerPosition.y
        );

        const clickedNode = e.target;
        let selectedNodes = [];
        let lockedGroup = null;

        let node = clickedNode;
        while (node && node !== this.stage) {
            if (node.name() === 'locked-group' && node.getAttr('locked') === true) {
                lockedGroup = node;
                break;
            }
            node = node.getParent();
        }

        if (lockedGroup) {
            selectedNodes = [lockedGroup];
        } else {
            selectedNodes = canvasState.transformer.nodes();
        }

        canvasState.contextMenu.show(menuPosition, selectedNodes);
    }

    handleDragEnd(e) {
        const node = e.target;
        if (!node || node === canvasState.stage) return;

        if (node.getAttr && node.getAttr("locked")) return;

        canvasState.saveHistory();
    }
    resetSelection() {
        if (canvasState.transformer) {
            canvasState.transformer.nodes([]);
        }
        canvasState.selectedShapeId = null;
        canvasState.currentSelection = null;
    }


}


export default EventManager;