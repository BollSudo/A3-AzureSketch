import constraintManager from "./ConstraintManager";
import canvasState from "../Canvas/CanvasState";
import constraintVisualizer from "./ConstraintVisualizer";
import RemoveConstraintCommand from "../Command/RemoveConstraintCommand";

export default class ConstraintPanel {
    constructor() {
        this.currentShapeId = null;
        this.isVisible = false;

        this.container = document.getElementById('constraint-panel');
        this.header = document.getElementById('cp-header');
        this.emptyState = document.getElementById('cp-empty-state');
        this.deleteAllBtn = document.getElementById('cp-delete-all');
        this.list = document.getElementById('cp-list');
        this.rowTemplate = document.getElementById('constraint-row-template');

        if (this.deleteAllBtn) {
            this.deleteAllBtn.addEventListener('click', () => {
                const constraints = constraintManager.getConstraintsForShape(this.currentShapeId);
                constraints.forEach(c => this._executeDelete(c.id));
                this.render();
            });
        }
    }

    show(shapeId) {
        if (!this.container) return;
        this.currentShapeId = shapeId;
        this.isVisible = true;

        this.container.classList.remove('hidden');
        this.render();
    }

    hide() {
        if (!this.container) return;
        constraintVisualizer.clearHighlights();
        this.currentShapeId = null;
        this.isVisible = false;
        this.container.classList.add('hidden');
    }

    render() {
        constraintVisualizer.clearHighlights();

        if (!this.isVisible || !this.currentShapeId) return;
        const constraints = constraintManager.getConstraintsForShape(this.currentShapeId);
        this.list.innerHTML = '';

        if (constraints.length === 0) {
            this.emptyState.classList.remove('hidden');
            this.deleteAllBtn.classList.add('hidden');
            return;
        } else {
            this.emptyState.classList.add('hidden');
            this.deleteAllBtn.classList.remove('hidden');
        }

        constraints.forEach(c => {
            const clone = this.rowTemplate.content.cloneNode(true);
            const row = clone.querySelector('.cp-row');
            const label = clone.querySelector('.cp-label');
            const deleteBtn = clone.querySelector('.cp-delete-btn');

            label.innerText = c.type;

            row.addEventListener('mouseenter', () => {
                const idsToHighlight = c.shapeIds.filter(id => !id.startsWith('connector-'));
                constraintVisualizer.highlightShapes(idsToHighlight);
            });
            row.addEventListener('mouseleave', () => {
                constraintVisualizer.clearHighlights();
            });

            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this._executeDelete(c.id);
                this.render();
            });

            this.list.appendChild(clone);
        });
    }

    _executeDelete(constraintId) {
        const command = new RemoveConstraintCommand(constraintId);
        canvasState.execute(command);
        canvasState.layerUI.batchDraw();
    }
}