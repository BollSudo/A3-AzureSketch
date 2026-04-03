import PanelTemplate from "./template/PanelTemplate";
import ConstraintItemTemplate from "./template/ConstraintItemTemplate";

export let isDebuggingRMethod = false;

export class ConstraintDebugPanel {

    /**
     * @param {ConstraintManager} constraintManager
     */
    constructor(constraintManager) {
        this.manager = constraintManager;
        this.containerId = 'constraint-debugger-panel';

        this.injectTemplate();

        this.panel = document.getElementById(this.containerId);
        this.listContainer = document.getElementById('cd-list-container');
        this.refreshBtn = document.getElementById('cd-btn-refresh');
        this.toggleBtn = document.getElementById('cd-btn-toggle');
        this.contentArea = document.getElementById('cd-content');
        this.activateCheckbox = document.getElementById('debug-checkbox');
        this.activateCheckbox.checked = isDebuggingRMethod;

        this.originalStyles = new Map(); // Store styles for highlighting
        this.isCollapsed = true;

        this.initListeners();
        this.initDraggable();
        this.applyCollapsedUi();
        this.render();
    }

    applyCollapsedUi() {
        if (!this.panel || !this.contentArea || !this.toggleBtn) return;
        this.contentArea.style.display = this.isCollapsed ? 'none' : 'block';
        this.toggleBtn.innerText = this.isCollapsed ? '+' : '–';
    }

    /**
     * Injects the debug panel template into the DOM
     */
    injectTemplate() {
        if (document.getElementById(this.containerId)) return;
        const template = new PanelTemplate().build();
        document.body.insertAdjacentHTML('beforeend', template);
    }

    /**
     * Binds event listeners
     */
    initListeners() {
        this.activateCheckbox.addEventListener('change', (e) => isDebuggingRMethod = e.target.checked)
        this.refreshBtn.addEventListener('click', () => this.render());

        this.listContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('cd-select')) {
                this.handleSolverChange(e.target);
            }
        });

        if (this.toggleBtn && this.contentArea) {
            this.toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.isCollapsed = !this.isCollapsed;
                this.applyCollapsedUi();
            });
        }

        this.listContainer.addEventListener('mouseover', (e) => {
            const item = e.target.closest('.cd-item');
            if (item && item.dataset.shapeIds) {
                const shapeIds = JSON.parse(item.dataset.shapeIds);
                this.highlightShapes(shapeIds, true);
            }
        });

        this.listContainer.addEventListener('mouseout', (e) => {
            const item = e.target.closest('.cd-item');
            if (item && item.dataset.shapeIds) {
                const shapeIds = JSON.parse(item.dataset.shapeIds);
                this.highlightShapes(shapeIds, false);
            }
        });
    }

    /**
     * Makes the panel draggable using the header as a handle
     */
    initDraggable() {
        const header = this.panel.querySelector('.cd-main-header');
        if (!header) return;

        header.style.cursor = 'move';
        header.style.userSelect = 'none';

        let isDragging = false;
        let startX, startY, initialLeft, initialTop;

        const onMouseDown = (e) => {
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;

            const rect = this.panel.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;
            this.panel.style.width = `${rect.width}px`;

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };

        const onMouseMove = (e) => {
            if (!isDragging) return;
            e.preventDefault();

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            this.panel.style.left = `${initialLeft + dx}px`;
            this.panel.style.top = `${initialTop + dy}px`;
        };

        const onMouseUp = () => {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        header.addEventListener('mousedown', onMouseDown);
    }

    /**
     * Generates HTML for the list of constraints based on current ones
     */
    render() {
        if (this.originalStyles.size > 0) {
            this.highlightShapes(Array.from(this.originalStyles.keys()), false);
        }
        const constraints = Array.from(this.manager.constraints.values());
        if (constraints.length === 0) {
            this.listContainer.innerHTML = '<div>No active constraints</div>';
            return;
        }
        this.listContainer.innerHTML = constraints.map(c => new ConstraintItemTemplate().build(c)).join('');
    }

    /**
     * Logic when a solver is selected : changes the active solver for the constraint
     * @param {HTMLSelectElement} selectElement selected option
     */
    handleSolverChange(selectElement) {
        const constraintId = selectElement.dataset.constraintId;
        const newIndex = parseInt(selectElement.value);
        const constraint = this.manager.constraints.get(constraintId);

        if (constraint) {
            console.log(`[ConstraintPanel] Switching constraint ${constraintId} to solver index ${newIndex}`);
            constraint.setActiveSolver(newIndex);
        }
    }

    /**
     * Highlights or restores shapes on the Canvas
     * @param {string[]} shapeIds Array of shape IDs
     * @param {boolean} isActive true to highlight, false to restore
     */
    highlightShapes(shapeIds, isActive) {
        if (!shapeIds || shapeIds.length === 0) return;
        const state = this.manager.canvasState;
        shapeIds.forEach(id => {
            const shape = state.stage.findOne(`#${id}`);
            if (shape) {
                if (isActive) {
                    this.storeOriginalStyles(id, shape);
                    this.highlightShape(shape);
                } else {
                    this.restoreOriginalStyles(id, shape);
                }
            }
        });
        if (state.layer) state.layer.batchDraw();
    }

    /**
     * Highlights a shape
     * @param shape Konva shape
     */
    highlightShape(shape) {
        shape.stroke('#00A1FF');
        shape.shadowColor('rgba(0, 161, 255, 0.6)');
        shape.shadowBlur(15);
    }

    /**
     * Stores shape's original styles in a registry
     * @param id shape ID
     * @param shape Konva shape
     */
    storeOriginalStyles(id, shape) {
        if (!this.originalStyles.has(id)) {
            this.originalStyles.set(id, {
                stroke: shape.stroke(),
                strokeWidth: shape.strokeWidth(),
                shadowColor: shape.shadowColor(),
                shadowBlur: shape.shadowBlur(),
                scale: shape.scale()
            });
        }
    }

    /**
     * Restores shape's original styles
     * @param id shape ID
     * @param shape Konva shape
     */
    restoreOriginalStyles(id, shape) {
        const style = this.originalStyles.get(id);
        if (style) {
            shape.stroke(style.stroke);
            shape.strokeWidth(style.strokeWidth);
            shape.shadowColor(style.shadowColor);
            shape.shadowBlur(style.shadowBlur);
            shape.scale(style.scale);
            this.originalStyles.delete(id);
        }
    }
}