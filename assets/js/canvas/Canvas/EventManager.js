import canvasState from "./CanvasState.js";
import ShapeFactory from "../Shape/ShapeFactory.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import ContextMenuManager from '../ContextMenu/ContextMenuManager.js';
import Konva from 'konva';

const LOCK_SVG = `
M12 17a2 2 0 0 0 2-2v-3a2 2 0 1 0-4 0v3a2 2 0 0 0 2 2zm6-5V9a6 6 0 0 0-12 0v3H4v10h16V12h-2zm-6-7a4 4 0 0 1 4 4v3H8V9a4 4 0 0 1 4-4z
`;
const UNLOCK_SVG = `
M17 8V7a5 5 0 0 0-10 0v3H5v10h14V8h-2zm-6-3a3 3 0 0 1 3 3v3H8V8a3 3 0 0 1 3-3z
`;

class EventManager {
    constructor() {
        const stage = canvasState.stage;
        const layer = canvasState.layer;

        const transformerGroup = new Konva.Group({name: 'transformer-group'});
        layer.add(transformerGroup);

        const transformer = new Konva.Transformer({
            ignoreStroke: true,
            anchorSize: 15,
            nodes: [],
            enabledAnchors: [
                "top-left", "top-right", "bottom-left", "bottom-right",
                "top-center", "bottom-center", "middle-left", "middle-right"
            ],
            rotationSnap: 15
        });
        transformerGroup.add(transformer);
        canvasState.transformer = transformer;

        const lockIcon = new Konva.Path({
            data: UNLOCK_SVG,
            fill: '#d3bc16',
            scaleX: 2,
            scaleY: 2,
            stroke: '#B8860B',
            strokeWidth: 1.5,
            draggable: false,
            name: 'lock-icon',
            visible: false,
            listening: true,
            cursor: 'pointer',
            shadowColor: 'rgba(0,0,0,0.3)',
            shadowBlur: 3,
            shadowOffset: {x: 1, y: 1},
            shadowOpacity: 0.5,
            perfectDrawEnabled: true
        });
        transformerGroup.add(lockIcon);
        canvasState.lockIcon = lockIcon;

        const selectionRectangle = new Konva.Rect({fill: 'rgba(0,0,255,0.10)', visible: false});
        layer.add(selectionRectangle);
        canvasState.selectionRectangle = selectionRectangle;

        canvasState.contextMenu = new ContextMenuManager();

        let x1, y1, x2, y2;
        let currentSelectedGroup = null;

        const updateLockIcon = () => {
            const nodes = transformer.nodes();
            const shouldShowLock = transformer.visible() &&
                (nodes.length > 1 || (currentSelectedGroup && currentSelectedGroup.children.length > 1));

            if (!shouldShowLock) {
                lockIcon.visible(false);
                return;
            }

            const isLocked = currentSelectedGroup ? currentSelectedGroup.getAttr('locked') : false;
            lockIcon.data(isLocked ? LOCK_SVG : UNLOCK_SVG);
            lockIcon.fill(isLocked ? '#666666' : '#FFD700');
            lockIcon.stroke(isLocked ? '#333333' : '#B8860B');
            lockIcon.visible(true);

            const transformerBox = transformer.getClientRect();
            lockIcon.position({
                x: transformerBox.x + transformerBox.width + 15,
                y: transformerBox.y - 30
            });

            lockIcon.moveToTop();
        };

        const applyLockState = (isLocked) => {
            if (!currentSelectedGroup) return;

            currentSelectedGroup.setAttr('locked', isLocked);

            if (isLocked) {
                currentSelectedGroup.draggable(true);
                currentSelectedGroup.children.forEach(child => {
                    child.draggable(false);
                });

                transformer.nodes([currentSelectedGroup]);
                transformer.enabledAnchors([]);
                transformer.rotateEnabled(false);
            } else {
                const group = currentSelectedGroup;
                const children = group.children.slice();
                const groupAbsolutePos = group.getAbsolutePosition();

                children.forEach(child => {
                    const childAbsolutePos = child.getAbsolutePosition();
                    child.moveTo(layer);
                    child.setAbsolutePosition({
                        x: childAbsolutePos.x,
                        y: childAbsolutePos.y
                    });

                    const originalTransform = child.getAttr('originalTransform');
                    if (originalTransform) {
                        child.rotation(originalTransform.rotation);
                        child.scaleX(originalTransform.scaleX);
                        child.scaleY(originalTransform.scaleY);
                    }

                    child.draggable(true);
                    child.setAttr('originalTransform', null);
                });

                group.destroy();
                currentSelectedGroup = null;

                transformer.nodes(children);
                transformer.enabledAnchors([
                    "top-left", "top-right", "bottom-left", "bottom-right",
                    "top-center", "bottom-center", "middle-left", "middle-right"
                ]);
                transformer.rotateEnabled(true);

                layer.batchDraw();
            }
        };

        lockIcon.on('mouseenter', function() {
            this.strokeWidth(2);
            this.fill(this.fill() === '#666666' ? '#888888' : '#FFED4E');
            layer.batchDraw();
        });

        lockIcon.on('mouseleave', function() {
            this.strokeWidth(1.5);
            const isLocked = currentSelectedGroup ? currentSelectedGroup.getAttr('locked') : false;
            this.fill(isLocked ? '#666666' : '#FFD700');
            layer.batchDraw();
        });

        lockIcon.on("click", () => {
            const nodes = transformer.nodes();

            if (nodes.length > 1) {
                const tempGroup = new Konva.Group();
                layer.add(tempGroup);

                nodes.forEach(node => {
                    const absolutePos = node.getAbsolutePosition();
                    node.setAttr('lockOriginalPos', absolutePos);
                    node.moveTo(tempGroup);
                    node.setAbsolutePosition(absolutePos);
                });

                const group = new Konva.Group({
                    draggable: true,
                    name: "locked-group"
                });
                layer.add(group);

                nodes.forEach(node => {
                    const originalPos = node.getAttr('lockOriginalPos');
                    node.moveTo(group);
                    node.setAttr('lockOriginalPos', null);
                });

                tempGroup.destroy();

                transformer.nodes([group]);
                currentSelectedGroup = group;
                applyLockState(true);
                return;
            }

            if (nodes.length === 1 && currentSelectedGroup) {
                const isLocked = currentSelectedGroup.getAttr("locked");
                applyLockState(!isLocked);
            }
        });

        transformer.on('transform', updateLockIcon);
        transformer.on('dragmove', updateLockIcon);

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

        // Gestion des evenements sur un mousedown
        stage.on('mousedown', (e) => {
            if (e.evt.button === 2) {
                return;
            }
            if (e.target === lockIcon) return;

            let parent = e.target.getParent();
            while (parent) {
                if (parent.getAttr && parent.getAttr('locked')) {
                    transformer.nodes([parent]);
                    currentSelectedGroup = parent;
                    updateLockIcon();
                    layer.batchDraw();
                    e.cancelBubble = true;
                    return;
                }
                parent = parent.getParent();
            }

            if (canvasState.activeShapeTool) {
                canvasState.isDrawing = true;
                canvasState.startPosition = this.getTransformedPointer();
                const shapeFactory = new ShapeFactory();
                canvasState.currentShape = shapeFactory.createShape(canvasState.activeShapeTool, canvasState.startPosition, {});
                canvasState.currentShape.name('shape');
                canvasState.currentShape.draggable(true);
                layer.add(canvasState.currentShape);
                return;
            }

            if (canvasState.activeActionTool === ToolType.SELECT && e.target === stage) {
                x1 = this.getTransformedPointer().x;
                y1 = this.getTransformedPointer().y;
                x2 = x1;
                y2 = y1;
                selectionRectangle.setAttrs({ x: x1, y: y1, width: 0, height: 0, visible: true });
            }
        });

        // Gestion des evenements sur un mousemove
        stage.on('mousemove', (e) => {
            // Cas creation de forme en cours...
            if (canvasState.isDrawing) {
                const currentPos = this.getTransformedPointer();
                const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
                if (!ShapeStrategyClass) return;
                new ShapeStrategyClass().update(canvasState.currentShape, canvasState.startPosition, currentPos);
                layer.batchDraw();
                return;
            }

            // Cas selection avec rectangle de selection en cours...
            if (canvasState.activeActionTool === ToolType.SELECT && selectionRectangle.visible()) {
                x2 = this.getTransformedPointer().x;
                y2 = this.getTransformedPointer().y;
                selectionRectangle.setAttrs({
                    x: Math.min(x1,x2),
                    y: Math.min(y1,y2),
                    width: Math.abs(x2-x1),
                    height: Math.abs(y2-y1)
                });
            }
        });

        stage.on('mouseup', () => {
            if (canvasState.isDrawing) {
                canvasState.isDrawing = false;
                return;
            }

            // Gestion de la selection avec le rectangle selection, quand cela a abouti
            if (canvasState.activeActionTool === ToolType.SELECT && selectionRectangle.visible()) {
                setTimeout(() => selectionRectangle.visible(false));
                const shapes = stage.find('.shape');
                const box = selectionRectangle.getClientRect();

                const selected = shapes.filter(shape => {
                    let parent = shape.getParent();
                    while (parent) {
                        if (parent.getAttr && parent.getAttr('locked')) {
                            return false;
                        }
                        parent = parent.getParent();
                    }
                    return Konva.Util.haveIntersection(box, shape.getClientRect());
                });

                if (selected.length === 0) {
                    transformer.nodes([]);
                    currentSelectedGroup = null;
                    lockIcon.visible(false);
                    layer.draw();
                    return;
                }

                if (selected.length > 1) {
                    selected.forEach(shape => shape.draggable(true));
                    transformer.nodes(selected);
                    currentSelectedGroup = null;

                    lockIcon.visible(true);
                    const trRect = transformer.getClientRect();
                    lockIcon.position({
                        x: trRect.x + trRect.width + 15,
                        y: trRect.y - 30
                    });
                    lockIcon.moveToTop();
                    lockIcon.fill('#FFD700');
                    lockIcon.data(UNLOCK_SVG);

                    layer.batchDraw();
                } else {
                    const singleShape = selected[0];
                    singleShape.draggable(true);
                    transformer.nodes([singleShape]);
                    currentSelectedGroup = null;
                    lockIcon.visible(false);
                    layer.batchDraw();
                }
            }
        });

        stage.on('click', (e) => {
            let node = e.target;
            while (node) {
                if (node.getAttr && node.getAttr("locked")) {
                    e.cancelBubble = true;
                    return;
                }
                node = node.getParent();
            }

            if (e.target === lockIcon) return;

            const selectedNodes = transformer.nodes();
            if (selectedNodes.includes(e.target)) {
                e.cancelBubble = true;
                return;
            }

            if (canvasState.activeActionTool === ToolType.DELETE &&
                e.target && e.target !== stage && e.target !== layer) {

                e.target.destroy();

                if (currentSelectedGroup && currentSelectedGroup.children.includes(e.target)) {
                    transformer.nodes([]);
                    currentSelectedGroup = null;
                    lockIcon.visible(false);
                }

                layer.draw();
            }

            setTimeout(() => {
                const nodes = transformer.nodes();
                const shouldShowLock = transformer.visible() &&
                    (nodes.length > 1 || (currentSelectedGroup && currentSelectedGroup.children.length > 1));

                if (!shouldShowLock) {
                    lockIcon.visible(false);
                }
            }, 10);
        });

        stage.on('contextmenu', (e) => {
            e.evt.preventDefault(); // Double sécurité

            const pointerPosition = stage.getPointerPosition();

            const container = stage.container();
            const containerRect = container.getBoundingClientRect();
            const menuPosition = new Position(
                containerRect.left + pointerPosition.x,
                containerRect.top + pointerPosition.y
            );

            const selectedNodes = transformer.nodes();

            canvasState.contextMenu.show(menuPosition, selectedNodes);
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

export default EventManager;