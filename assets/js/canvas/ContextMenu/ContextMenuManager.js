import canvasState from '../Canvas/CanvasState.js';
import Konva from 'konva';
import ToolType from '../Tool/ToolType.js';
import ZIndexHandler from "../Canvas/Handler/ZIndexHandler";
import TextStrategy from "../Shape/Strategy/TextStrategy.js";

class ContextMenuManager {
    constructor() {
        this.zIndexHandler = new ZIndexHandler();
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
            // On pourrait peut-être refactor ça plus tard pour un code plus propre
            this.items.push({
                label: 'Copier',
                enabled: true,
                action: () => this.copySelection(selectedNodes)
            })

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
        }

        if (canvasState.clipboard.length > 0) {
            this.items.push({
                label: 'Coller',
                enabled: true,
                action: () => this.pasteSelection()
            });
        }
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
            node.destroy();
        });
        canvasState.transformer.nodes([]);
        canvasState.layer.batchDraw();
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

        canvasState.clipboard.forEach(nodeConfig => {
            let newNode;

            const newAttrs = { ...nodeConfig.attrs };
            const offsetX = 20;
            const offsetY = 20;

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
                newAttrs.x = newAttrs.x + offsetX;
                newAttrs.y = newAttrs.y + offsetY;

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

            canvasState.layer.add(newNode);

            if (nodeConfig.type === 'Text') {
                TextStrategy.attachToTextNode(newNode, false);
            }

            newNodes.push(newNode);
        });

        canvasState.transformer.nodes(newNodes);
        canvasState.layer.batchDraw();
    }
}

export default ContextMenuManager;