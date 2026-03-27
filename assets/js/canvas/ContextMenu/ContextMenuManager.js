import canvasState from '../Canvas/CanvasState.js';
import GroupCommand from "../Command/GroupCommand.js";
import UngroupCommand from "../Command/UngroupCommand.js";
import RemoveShapeCommand from "../Command/RemoveShapeCommand.js";
import ZIndexCommand from "../Command/ZIndexCommand.js";
import * as clipboardActions from "../ClipboardActions.js";

class ContextMenuManager {
    constructor() {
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
            this.items.push({
                label: 'Copier',
                enabled: true,
                action: () => clipboardActions.copy(selectedNodes)
            });

            if (selectedNodes[0].name() !== 'locked-group') {
                this.items.push({
                    label: 'Couper',
                    enabled: true,
                    action: () => clipboardActions.cut(selectedNodes)
                });
            }

            this.items.push({
                label: 'Mettre au premier plan',
                enabled: true,
                action: () => canvasState.execute(new ZIndexCommand(selectedNodes, 'top'))
            });

            this.items.push({
                label: 'Mettre à l’arrière-plan',
                enabled: true,
                action: () => canvasState.execute(new ZIndexCommand(selectedNodes, 'bottom'))
            });

            if (selectedNodes[0].name() !== 'locked-group') {
                this.items.push({
                    label: 'Supprimer',
                    enabled: true,
                    action: () => selectedNodes.forEach(node => canvasState.execute(new RemoveShapeCommand(node)))
                });
            }

            const lockItem = this.createLockMenuItems(selectedNodes);
            if (lockItem) {
                this.items.push(lockItem);
            }
        }

        if (canvasState.clipboard.length > 0) {
            this.items.push({
                label: 'Coller',
                enabled: true,
                action: () => clipboardActions.paste()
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
                action: () => {
                    if (isLocked) {
                        canvasState.execute(new UngroupCommand(selectedNodes[0]));
                    } else {
                        console.error("Trying to lock an unlocked group. This should not happen.");
                    }
                }
            };
        }

        if (isMultipleSelection) {
            return {
                label: 'Verrouiller le groupe',
                enabled: true,
                action: () => canvasState.execute(new GroupCommand(selectedNodes))
            };
        }

        return null;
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
}

export default ContextMenuManager;