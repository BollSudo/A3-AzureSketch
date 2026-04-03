import canvasState from "./CanvasState.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import ContextMenuManager from '../ContextMenu/ContextMenuManager.js';
import DrawingHandler from "./Handler/DrawingHandler";
import SelectionHandler from "./Handler/SelectionHandler";
import DeletionHandler from "./Handler/DeletionHandler";
import ZoomHandler from "./Handler/ZoomHandler";
import MoveShapeCommand from "../Command/MoveShapeCommand";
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
        this.dragStartPositions = new Map();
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
        this.stage.on('dragstart', (e) => this.handleDragStart(e));
        this.stage.on('dragend', (e) => this.handleDragEnd(e));
        this.stage.on('contextmenu', (e) => this.handleContextMenu(e));
        this.stage.on('wheel', (e) => this.handleWheel(e));
        this.stage.on('mousedown', (e) => this.handleMouseDown(e));
        this.stage.on('mousemove', (e) => this.handleMouseMove(e));
        this.stage.on('mouseup', (e) => this.handleMouseUp(e));


        //custom
        this.stage.on('toolchange', (e) => this.handleToolChange(e));
    }

    handleToolChange(e) {
        if (!e.preserveSelection) {
            this.resetSelection();
            this.selectionHandler.clearSelection();
        }
        this.constraintHandler.resetTool();
    }


    handleWheel(e) {
        this.zoomHandler.zoomOnWheel(e);
    }

    handleMouseDown(e) {
        if (e.evt.button === 1) {
            e.evt.preventDefault();
            this.stage.container().style.cursor = 'grabbing';
            this.stage.draggable(true);
            this.stage.startDrag();
            return;
        }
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
        if (e.evt.button === 1) {
            this.stage.draggable(false);
            this.stage.container().style.cursor = 'default';
            return;
        }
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

        this.constraintHandler.togglePanel(e.target);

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

    handleDragStart(e) {
        const draggedNode = e.target;
        if (!draggedNode || draggedNode === this.stage || (draggedNode.getAttr && draggedNode.getAttr("locked"))) {
            return;
        }
        this.constraintHandler.togglePanel(draggedNode);

        const nodes = canvasState.transformer.nodes().length > 0 ? canvasState.transformer.nodes() : [draggedNode];
        nodes.forEach(node => {
            this.dragStartPositions.set(node, { x: node.x(), y: node.y() });
        });
    }

    handleDragEnd(e) {
        const draggedNode = e.target;
        if (!draggedNode || draggedNode === this.stage || (draggedNode.getAttr && draggedNode.getAttr("locked"))) {
            return;
        }
        const nodes = canvasState.transformer.nodes().length > 0 ? canvasState.transformer.nodes() : [draggedNode];
        const oldPositions = [];
        const newPositions = [];

        nodes.forEach(node => {
            if (this.dragStartPositions.has(node)) {
                oldPositions.push(this.dragStartPositions.get(node));
                newPositions.push({ x: node.x(), y: node.y() });
            }
        });

        if (oldPositions.length > 0) {
            canvasState.execute(new MoveShapeCommand(nodes, oldPositions, newPositions));
        }

        this.dragStartPositions.clear();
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
