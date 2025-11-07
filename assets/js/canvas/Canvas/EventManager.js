import canvasState from "./CanvasState.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import ContextMenuManager from '../ContextMenu/ContextMenuManager.js';
import DrawingHandler from "./Handler/DrawingHandler";
import SelectionHandler from "./Handler/SelectionHandler";
import LockHandler from "./Handler/LockHandler";
import DeletionHandler from "./Handler/DeletionHandler";
import ZoomHandler from "./Handler/ZoomHandler";


class EventManager {
    constructor() {
        this.stage = canvasState.stage;

        this.lockHandler = new LockHandler();
        this.selectionHandler = new SelectionHandler();
        this.drawingHandler = new DrawingHandler();
        this.deletionHandler = new DeletionHandler();
        this.zoomHandler = new ZoomHandler();
        canvasState.contextMenu = new ContextMenuManager();
        // TODO ContextMenuHandler (séparation of menu création and event handling)

        this.attachEvents();
    }

    attachEvents() {
        this.stage.on('click', (e) => this.handleMouseClick(e));
        // this.stage.on('dragstart', (e) => this.handleDragStart(e));
        // this.stage.on('dragend', (e) => this.handleDragEnd(e));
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

        //custom
        this.stage.on('toolchange', (e) => this.handleToolChange(e));
    }

    handleToolChange(e) {
        this.selectionHandler.clearSelection();
    }

    handleWheel(e) {
        this.zoomHandler.zoomOnWheel(e);
    }

    handleMouseDown(e) {
        if (e.evt.button === 2) {
            return;
        }
        if (e.target === canvasState.lockIcon) return;

        let parent = e.target.getParent();
        while (parent) {
            if (parent.getAttr && parent.getAttr('locked')) {
                canvasState.transformer.nodes([parent]);
                canvasState.currentSelectedGroup = parent;
                this.lockHandler.updateLockIcon(canvasState.currentSelectedGroup);
                canvasState.layer.batchDraw();
                e.cancelBubble = true;
                return;
            }
            parent = parent.getParent();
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

        if (e.target === canvasState.lockIcon) return;

        const selectedNodes = canvasState.transformer.nodes();
        if (selectedNodes.includes(e.target)) {
            e.cancelBubble = true;
            return;
        }

        if (canvasState.activeActionTool === ToolType.DELETE) {
            this.deletionHandler.delete(e)
        }

        setTimeout(() => {
            const nodes = canvasState.transformer.nodes();
            const shouldShowLock = canvasState.transformer.visible() &&
                (nodes.length > 1 || (canvasState.currentSelectedGroup && canvasState.currentSelectedGroup.children.length > 1));

            if (!shouldShowLock) {
                canvasState.lockIcon.visible(false);
            }
        }, 10);
    }

    handleContextMenu(e) {
        e.evt.preventDefault(); // Double sécurité
        const pointerPosition = canvasState.stage.getPointerPosition();
        const container = canvasState.stage.container();
        const containerRect = container.getBoundingClientRect();
        const menuPosition = new Position(
            containerRect.left + pointerPosition.x,
            containerRect.top + pointerPosition.y
        );
        const selectedNodes = canvasState.transformer.nodes();
        canvasState.contextMenu.show(menuPosition, selectedNodes);
    }
}

export default EventManager;