import canvasState from "../Canvas/CanvasState";

export default class ConstraintVisualizer {

    /**
     * @param {ConstraintManager} constraintManager
     */
    constructor(constraintManager) {
        this.constraintManager = constraintManager;
        this.canvasState = canvasState;

        this.originalStyles = new Map();
        this.highlightedShapeIds = new Set();

        this.highlightStyle = {
            stroke: '#7C3AED',
            strokeWidth: 2,
            shadowColor: 'rgba(124, 58, 237, 0.5)',
            shadowBlur: 10
        };

        this.init();
    }

    /**
     * Initialize event listeners
     */
    init() {
        const stage = this.canvasState.stage;
        stage.on('click.constraintViz tap.constraintViz', () => {
            setTimeout(() => this.updateHighlights(), 0);
        });
        stage.on('dragend.constraintViz', () => {
            setTimeout(() => this.updateHighlights(), 0);
        });
        stage.on('mousedown.constraintViz touchstart.constraintViz', (e) => {
            if (e.target === stage) {
                setTimeout(() => this.updateHighlights(), 0);
            }
        });
    }

    /**
     * Update highlights based on current transformer selection
     */
    updateHighlights() {
        const transformer = this.canvasState.transformer;
        if (!transformer) return;
        this.clearHighlights();

        const currentNodes = transformer.nodes();
        if (currentNodes.length !== 1) return;

        const selectedShape = currentNodes[0];
        const selectedId = selectedShape.id();

        const relatedConstraints = this.getConstraintsForShape(selectedId);
        if (relatedConstraints.length === 0) return;

        const relatedShapeIds = new Set();
        for (const constraint of relatedConstraints) {
            for (const shapeId of constraint.shapeIds) {
                if (shapeId !== selectedId && !shapeId.startsWith('connector-')) {
                    relatedShapeIds.add(shapeId);
                }
            }
        }
        this.highlightShapes(relatedShapeIds);
    }

    /**
     * Finds all constraints involving a given shape.
     * @param {string} shapeId
     * @returns {Constraint[]}
     */
    getConstraintsForShape(shapeId) {
        return [...this.constraintManager.constraints.values()].filter(
            constraint => constraint.shapeIds.includes(shapeId)
        );
    }

    /**
     * Highlights the given shapes with the constraint visualization style.
     * @param {Set<string>} shapeIds
     */
    highlightShapes(shapeIds) {
        for (const id of shapeIds) {
            const shape = this.canvasState.stage.findOne(`#${id}`);
            if (!shape) continue;
            this.storeOriginalStyle(id, shape);
            this.applyHighlight(shape);
            this.highlightedShapeIds.add(id);
        }
        this.canvasState.layer?.batchDraw();
    }

    /**
     * Apply highlight style to a shape
     * @param {Konva.Shape|Konva.Group} shape
     */
    applyHighlight(shape) {
        shape.stroke(this.highlightStyle.stroke);
        shape.strokeWidth(this.highlightStyle.strokeWidth);
        shape.shadowColor(this.highlightStyle.shadowColor);
        shape.shadowBlur(this.highlightStyle.shadowBlur);
        shape.shadowEnabled(true);
    }

    /**
     * Stores the original style of a shape before highlighting.
     * @param {string} id
     * @param {Konva.Shape|Konva.Group} shape
     */
    storeOriginalStyle(id, shape) {
        if (this.originalStyles.has(id)) return;
        this.originalStyles.set(id, {
            stroke: shape.stroke(),
            strokeWidth: shape.strokeWidth(),
            shadowColor: shape.shadowColor(),
            shadowBlur: shape.shadowBlur(),
            shadowEnabled: shape.shadowEnabled()
        });
    }

    /**
     * Restores the original style of a shape.
     * @param {string} id
     * @param {Konva.Shape|Konva.Group} shape
     */
    restoreOriginalStyle(id, shape) {
        const style = this.originalStyles.get(id);
        if (!style) return;
        shape.stroke(style.stroke);
        shape.strokeWidth(style.strokeWidth);
        shape.shadowColor(style.shadowColor);
        shape.shadowBlur(style.shadowBlur);
        shape.shadowEnabled(style.shadowEnabled);
        this.originalStyles.delete(id);
    }

    /**
     * Clears all current highlights and restores original styles.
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
     * Cleans up event listeners. Call when disposing of the visualizer.
     */
    destroy() {
        const stage = this.canvasState.stage;
        stage.off('click.constraintViz tap.constraintViz');
        stage.off('dragend.constraintViz');
        stage.off('mousedown.constraintViz touchstart.constraintViz');
        this.clearHighlights();
    }
}