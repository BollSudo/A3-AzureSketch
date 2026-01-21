import canvasState from "../Canvas/CanvasState";

/**
 * Visualizes constraints by highlighting related shapes on hover.
 */
class ConstraintVisualizer {

    /**
     * @param {ConstraintManager} constraintManager
     */
    constructor(constraintManager) {
        this.constraintManager = constraintManager;
        this.canvasState = canvasState;

        this.originalStyles = new Map();
        this.highlightedShapeIds = new Set();
        this.enabled = false;
        this.highlightStyle = {
            stroke: '#FF0000',
            strokeWidth: 5
        };
    }

    /**
     * Enable constraint visualization on hover
     */
    enable() {
        if (this.enabled) return;
        this.enabled = true;
        const layer = this.canvasState.layer;
        if (!layer) return;

        layer.on('mouseenter.constraintViz', (e) => {
            const shape = e.target;
            if (!shape.hasName('shape')) return;
            this.showConstraints(shape.id());
        });
        layer.on('mouseleave.constraintViz', (e) => {
            const shape = e.target;
            if (!shape.hasName('shape')) return;
            this.clearHighlights();
        });
    }

    /**
     * Disable constraint visualization
     */
    disable() {
        if (!this.enabled) return;
        this.enabled = false;

        const layer = this.canvasState.layer;
        if (layer) {
            layer.off('mouseenter.constraintViz');
            layer.off('mouseleave.constraintViz');
        }
        this.clearHighlights();
    }

    /**
     * Toggle constraint visualization
     * @returns {boolean} new state
     */
    toggle() {
        if (this.enabled) {
            this.disable();
        } else {
            this.enable();
        }
        return this.enabled;
    }

    /**
     * Show constraints for a given shape
     * @param {string} shapeId
     */
    showConstraints(shapeId) {
        const relatedConstraints = this.constraintManager.getConstraintsForShape(shapeId);
        if (relatedConstraints.length === 0) return;

        const relatedShapeIds = new Set();
        for (const constraint of relatedConstraints) {
            for (const id of constraint.shapeIds) {
                if (id !== shapeId && !id.startsWith('connector-')) {
                    relatedShapeIds.add(id);
                }
            }
        }
        this.highlightShapes(relatedShapeIds);
    }

    /**
     * Highlight shapes
     * @param {Set<string>} shapeIds
     */
    highlightShapes(shapeIds) {
        for (const id of shapeIds) {
            const shape = this.canvasState.stage.findOne(`#${id}`);
            if (!shape) continue;
            this.storeOriginalStyle(id, shape);
            shape.stroke(this.highlightStyle.stroke);
            shape.strokeWidth(this.highlightStyle.strokeWidth);
            this.highlightedShapeIds.add(id);
        }
        this.canvasState.layer?.batchDraw();
    }

    /**
     * Store original style
     */
    storeOriginalStyle(id, shape) {
        if (this.originalStyles.has(id)) return;
        this.originalStyles.set(id, {
            stroke: shape.stroke(),
            strokeWidth: shape.strokeWidth()
        });
    }

    /**
     * Restore original style
     */
    restoreOriginalStyle(id, shape) {
        const style = this.originalStyles.get(id);
        if (!style) return;
        shape.stroke(style.stroke);
        shape.strokeWidth(style.strokeWidth);
        this.originalStyles.delete(id);
    }

    /**
     * Clear all highlights
     */
    clearHighlights() {
        for (const id of this.highlightedShapeIds) {
            const shape = this.canvasState.stage.findOne(`#${id}`);
            if (shape) {
                this.restoreOriginalStyle(id, shape);
            }
        }
        this.highlightedShapeIds.clear();
        this.canvasState.layer?.batchDraw();
    }

    /**
     * Cleanup
     */
    destroy() {
        this.disable();
    }
}

import constraintManager from "./ConstraintManager";

const constraintVisualizer = new ConstraintVisualizer(constraintManager);
export default constraintVisualizer;