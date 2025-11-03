import canvasState from '../Canvas/CanvasState.js';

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
            // On pourrait peut-être refactor ça plus tard pour un code plus propre
            this.items.push({
                label: 'Supprimer',
                enabled: true,
                action: () => this.deleteSelection(selectedNodes)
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
}

export default ContextMenuManager;