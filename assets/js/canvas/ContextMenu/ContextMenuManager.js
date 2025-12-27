import canvasState from '../Canvas/CanvasState.js';
import Konva from 'konva';
import ToolType from '../Tool/ToolType.js';
import ZIndexHandler from "../Canvas/Handler/ZIndexHandler";
import TextStrategy from "../Shape/Strategy/TextStrategy.js";
import DeletionHandler from "../Canvas/Handler/DeletionHandler";

class ContextMenuManager {
    constructor() {
        this.zIndexHandler = new ZIndexHandler();
        this.deletionHandler = new DeletionHandler();
        this.menuElement = null;
        this.isVisible = false;
        this.items = [];

        this.init();
    }

    init() {
        this.createMenuElement();

        document.addEventListener('click', (e) => {
            if (this.isVisible && !this.menuElement.contains(e.target)) {
                this.hide();
            }
        });
    }

    createMenuElement() {
        this.menuElement = document.createElement('div');
        this.menuElement.id = 'context-menu';
        this.menuElement.className = 'context-menu';
        this.menuElement.style.display = 'none';
        document.body.appendChild(this.menuElement);
    }

    show(position, selectedNodes = []) {
        this.items = [];
        this.menuElement.innerHTML = '';

        this.buildMenuItems(selectedNodes);

        if (this.items.length === 0) {
            return;
        }

        this.items.forEach(item => {
            const itemElement = this.createMenuItemElement(item);
            this.menuElement.appendChild(itemElement);
        });

        this.positionMenu(position);

        this.menuElement.style.display = 'block';
        this.isVisible = true;
    }

    buildMenuItems(selectedNodes) {
        if (selectedNodes.length > 0) {
            const isLockedGroup = selectedNodes.length === 1 &&
                selectedNodes[0].name() === 'locked-group' &&
                selectedNodes[0].getAttr('locked') === true;

            if (isLockedGroup) {
                this.items.push({
                    label: 'Copier',
                    enabled: true,
                    action: () => this.copySelectionLocked(selectedNodes)
                })
            } else {

                // On pourrait peut-être refactor ça plus tard pour un code plus propre
                this.items.push({
                    label: 'Copier',
                    enabled: true,
                    action: () => this.copySelection(selectedNodes)
                })
            }

            this.items.push({
                label: 'Mettre au premier plan',
                enabled: true,
                action: () => this.zIndexHandler.moveToTop(selectedNodes)
            })

            this.items.push({
                label: 'Mettre à l’arrière-plan',
                enabled: true,
                action: () => this.zIndexHandler.moveToBottom(selectedNodes)
            })

            this.items.push({
                label: 'Supprimer',
                enabled: true,
                action: () => this.deleteSelection(selectedNodes)
            });
            const lockItem = this.createLockMenuItems(selectedNodes);
            if (lockItem) {
                this.items.push(lockItem);
            }
        }

        if (canvasState.clipboard.length > 0) {
            this.items.push({
                label: 'Coller',
                enabled: true,
                action: () => this.pasteSelection()
            });
        }
    }

    createLockMenuItems(selectedNodes) {
        const isGroup = selectedNodes.length === 1 &&
            selectedNodes[0].name() === 'locked-group';

        const isMultipleSelection = selectedNodes.length > 1;

        if (isGroup) {
            const isLocked = selectedNodes[0].getAttr('locked') === true;
            return {
                label: isLocked ? 'Déverrouiller' : 'Verrouiller',
                enabled: true,
                action: () => isLocked ?
                    this.unlockGroup(selectedNodes[0]) :
                    this.lockSelection(selectedNodes)
            };
        }

        if (isMultipleSelection) {
            return {
                label: 'Verrouiller le groupe',
                enabled: true,
                action: () => this.lockSelection(selectedNodes)
            };
        }

        return null;
    }

    lockSelection(selectedNodes) {
        const layer = canvasState.layer;

        canvasState.transformer.nodes([]);

        const lockedGroup = new Konva.Group({
            draggable: true,
            name: "locked-group",
            locked: true,
            listening: true
        });
        layer.add(lockedGroup);

        const groupTransformer = new Konva.Transformer({
            enabledAnchors: [],
            rotateEnabled: false,
            resizeEnabled: false,
            borderStroke: 'blue',
            borderStrokeWidth: 2,
            ignoreStroke: true,
            draggable: false
        });
        layer.add(groupTransformer);
        groupTransformer.nodes([lockedGroup]);

        selectedNodes.forEach(node => {
            const originalPos = node.getAttr('lockOriginalPos');
            node.moveTo(lockedGroup);
            node.setAttr('lockOriginalPos', null);
            node.draggable(false);
        });

        lockedGroup.off('contextmenu');
        lockedGroup.on('contextmenu', (e) => {
            e.evt.preventDefault();
            const pos = canvasState.stage.getPointerPosition();
            const container = canvasState.stage.container();
            const containerRect = container.getBoundingClientRect();
            const menuPosition = {
                x: containerRect.left + pos.x,
                y: containerRect.top + pos.y
            };
            this.show(menuPosition, [lockedGroup]);
        });


        lockedGroup.setAttr('groupTransformer', groupTransformer);
        layer.batchDraw();
        canvasState.saveHistory();
    }
    unlockGroup(lockedGroup) {
        const layer = canvasState.layer;
        const children = lockedGroup.children.slice();

        const groupTransformer = lockedGroup.getAttr('groupTransformer');
        if (groupTransformer) {
            groupTransformer.destroy();
        }

        children.forEach(child => {
            const childAbsolutePos = child.getAbsolutePosition();
            child.moveTo(layer);
            child.setAbsolutePosition({
                x: childAbsolutePos.x,
                y: childAbsolutePos.y
            });
            child.draggable(true);

            child.off('mousedown touchstart');
        });

        lockedGroup.destroy();

        canvasState.transformer.nodes(children);
        canvasState.transformer.enabledAnchors([
            "top-left", "top-right", "bottom-left", "bottom-right",
            "top-center", "bottom-center", "middle-left", "middle-right"
        ]);
        canvasState.transformer.rotateEnabled(true);

        layer.batchDraw();
        canvasState.saveHistory();
    }




    createMenuItemElement(item) {
        const itemElement = document.createElement('div');
        itemElement.className = 'context-menu-item';

        if (!item.enabled) {
            itemElement.classList.add('disabled');
        }

        itemElement.textContent = item.label;

        if (item.enabled) {
            itemElement.addEventListener('click', (e) => {
                e.stopPropagation();
                item.action();
                this.hide();
            });
        }

        return itemElement;
    }

    positionMenu(position) {
        this.menuElement.style.left = `${position.x}px`;
        this.menuElement.style.top = `${position.y}px`;

        const contextMenuDOMRect = this.menuElement.getBoundingClientRect();
        const windowWidth = window.innerWidth;
        if (contextMenuDOMRect.right > windowWidth) {
            this.menuElement.style.left = `${windowWidth - contextMenuDOMRect.width - 10}px`;
        }

        const windowHeight = window.innerHeight;
        if (contextMenuDOMRect.bottom > windowHeight) {
            this.menuElement.style.top = `${windowHeight - contextMenuDOMRect.height - 10}px`;
        }
    }

    hide() {
        this.menuElement.style.display = 'none';
        this.isVisible = false;
        this.items = [];
    }

    deleteSelection(selectedNodes) {
        selectedNodes.forEach(node => {
            if (node.hasName('shape')) {
                this.deletionHandler.deleteShape(node);
            } else {
                node.destroy();
            }
        });
        canvasState.transformer.nodes([]);
        canvasState.layer.batchDraw();
    }

    copySelectionLocked(selectedNodes) {
        const lockedGroup = selectedNodes[0];
        canvasState.clipboard = [];

        lockedGroup.children.forEach(child => {
            const nodeConfigToCopy = {
                type: child.getClassName(),
                attrs: child.getAttrs(),
                isFromLockedGroup: true
            };
            canvasState.clipboard.push(nodeConfigToCopy);
        });

    }

    copySelection(selectedNodes) {
        canvasState.clipboard = [];
        selectedNodes.forEach(node => {
            const nodeConfigToCopy = {
                type: node.getClassName(),
                attrs: node.getAttrs()
            };
            canvasState.clipboard.push(nodeConfigToCopy);
        });
    }

    pasteSelection() {
        if (canvasState.clipboard.length === 0) {
            return;
        }

        const newNodes = [];
        const offsetX = 20;
        const offsetY = 20;

        const isPastingLockedGroup = canvasState.clipboard.some(item => item.isFromLockedGroup);

        canvasState.clipboard.forEach(nodeConfig => {
            let newNode;

            const newAttrs = { ...nodeConfig.attrs };


            if (!isPastingLockedGroup) {
                newAttrs.x = (newAttrs.x || 0) + offsetX;
                newAttrs.y = (newAttrs.y || 0) + offsetY;
            } else {
                newAttrs.x = (newAttrs.x || 0) + 30;
                newAttrs.y = (newAttrs.y || 0) + 30;
            }

            if (nodeConfig.type === 'Line') {
                // ????
                if (newAttrs.points && Array.isArray(newAttrs.points)) {
                    newAttrs.points = newAttrs.points.map((coord, index) => {
                        return index % 2 === 0 ? coord + offsetX : coord + offsetY;
                    });
                }
                newAttrs.strokeScaleEnabled = false;
                newNode = new Konva.Line(newAttrs);
            } else {
                switch (nodeConfig.type) {
                    case 'Circle':
                        newNode = new Konva.Circle(newAttrs);
                        break;
                    case 'Rect':
                        newNode = new Konva.Rect(newAttrs);
                        break;
                    case 'Ellipse':
                        newNode = new Konva.Ellipse(newAttrs);
                        break;
                    case 'Text':
                        newNode = new Konva.Text(newAttrs);
                        break;
                    default:
                        return;
                }
            }

            // TODO clean (conflict avec groups)
            // // Code dupliqué depuis EventManager (peut être refactor pour chaque nouvelle forme crée ?)
            // newNode.on("mousedown", () => {
            //     if (canvasState.activeActionTool === ToolType.SELECT) {
            //         newNode.draggable(true);
            //     }
            // });
            // newNode.on("mouseup", () => newNode.draggable(false));

            // ?
            canvasState.layer.add(newNode);

            if (nodeConfig.type === 'Text') {
                TextStrategy.attachToTextNode(newNode, false);
            }

            newNodes.push(newNode);

            if (newNode) {
                canvasState.layer.add(newNode);
                newNodes.push(newNode);
            }
            // ?
        });

        if (isPastingLockedGroup && newNodes.length > 0) {
            this.lockSelection(newNodes);
        } else {
            canvasState.transformer.nodes(newNodes);
            canvasState.layer.batchDraw();
        }
    }
}

export default ContextMenuManager;