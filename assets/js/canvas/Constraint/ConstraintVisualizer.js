import canvasState from "../Canvas/CanvasState";
import ShapeFactory from "../Shape/ShapeFactory";
import constraintManager from "./ConstraintManager";
import Konva from "konva";

/**
 * Visualizes constraints by highlighting related shapes on hover
 * and drawing dashed lines between constrained shapes.
 */
class ConstraintVisualizer {

    /**
     * @param {ConstraintManager} constraintManager
     */
    constructor(constraintManager) {
        this.constraintManager = constraintManager;
        this.canvasState = canvasState;
        this.shapeFactory = new ShapeFactory();

        this.originalStyles = new Map();
        this.highlightedShapeIds = new Set();
        this.connectorLines = [];
        this.enabled = false;

        this.highlightStyle = {
            stroke: '#FF0000',
            strokeWidth: 3
        };

        this.lineStyle = {
            stroke: '#FF0000',
            strokeWidth: 2,
            dash: [10, 5],
            lineCap: 'round'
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
        layer.on('dragstart.constraintViz', () => {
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
            layer.off('dragstart.constraintViz');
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
            this.drawConstraintLine(constraint);
        }
        this.highlightShapes(relatedShapeIds);
    }

    /**
     * Draw a dashed line between constrained shapes based on constraint type
     * @param {Constraint} constraint
     */
    drawConstraintLine(constraint) {
        const shapeIds = constraint.shapeIds.filter(id => !id.startsWith('connector-'));
        if (shapeIds.length < 2) return;
        const shapes = shapeIds.map(id => this.canvasState.stage.findOne(`#${id}`)).filter(Boolean);
        if (shapes.length < 2) return;
        const points = this.calculateLinePoints(constraint.type, shapes);
        if (!points) return;

        const line = new Konva.Line({
            points: points,
            stroke: this.lineStyle.stroke,
            strokeWidth: this.lineStyle.strokeWidth,
            dash: this.lineStyle.dash,
            lineCap: this.lineStyle.lineCap,
            listening: false,
            name: 'constraint-viz-line'
        });
        this.canvasState.layer.add(line);
        this.connectorLines.push(line);
    }

    /**
     * Calculate line points based on constraint type
     * @param {string} type
     * @param {Konva.Shape[]} shapes
     * @returns {number[]|null}
     */
    calculateLinePoints(type, shapes) {
        const boxes = shapes.map(shape => {
            const rect = shape.getClientRect();
            const stage = this.canvasState.stage;
            return {
                x: (rect.x - stage.x()) / stage.scaleX(),
                y: (rect.y - stage.y()) / stage.scaleY(),
                width: rect.width / stage.scaleX(),
                height: rect.height / stage.scaleY()
            };
        });

        switch (type) {
            case 'align-x-left':
                return this.getVerticalLinePoints(boxes, 'left');
            case 'align-x-right':
                return this.getVerticalLinePoints(boxes, 'right');
            case 'align-y-top':
                return this.getHorizontalLinePoints(boxes, 'top');
            case 'align-y-bottom':
                return this.getHorizontalLinePoints(boxes, 'bottom');
            case 'horizontal-centering':
                return this.getHorizontalLinePoints(boxes, 'center');
            case 'vertical-centering':
                return this.getVerticalLinePoints(boxes, 'center');
            default:
                return null;
        }
    }

    /**
     * Get vertical line points (for left/right/center-x alignment)
     * @param {Object[]} boxes
     * @param {string} position - 'left', 'right', or 'center'
     */
    getVerticalLinePoints(boxes, position) {
        let x;
        if (position === 'left') {
            x = Math.min(...boxes.map(b => b.x));
        } else if (position === 'right') {
            x = Math.max(...boxes.map(b => b.x + b.width));
        } else {
            x = boxes.reduce((sum, b) => sum + b.x + b.width / 2, 0) / boxes.length;
        }

        const minY = Math.min(...boxes.map(b => b.y)) - 10;
        const maxY = Math.max(...boxes.map(b => b.y + b.height)) + 10;

        return [x, minY, x, maxY];
    }

    /**
     * Get horizontal line points (for top/bottom/center-y alignment)
     * @param {Object[]} boxes
     * @param {string} position - 'top', 'bottom', or 'center'
     */
    getHorizontalLinePoints(boxes, position) {
        let y;
        if (position === 'top') {
            y = Math.min(...boxes.map(b => b.y));
        } else if (position === 'bottom') {
            y = Math.max(...boxes.map(b => b.y + b.height));
        } else {
            y = boxes.reduce((sum, b) => sum + b.y + b.height / 2, 0) / boxes.length;
        }

        const minX = Math.min(...boxes.map(b => b.x)) - 10;
        const maxX = Math.max(...boxes.map(b => b.x + b.width)) + 10;

        return [minX, y, maxX, y];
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
     * Clear all highlights and connector lines
     */
    clearHighlights() {
        // Restore shape styles
        for (const id of this.highlightedShapeIds) {
            const shape = this.canvasState.stage.findOne(`#${id}`);
            if (shape) {
                this.restoreOriginalStyle(id, shape);
            }
        }
        this.highlightedShapeIds.clear();
        for (const line of this.connectorLines) {
            line.destroy();
        }
        this.connectorLines = [];
        this.canvasState.layer?.batchDraw();
    }

    /**
     * Cleanup
     */
    destroy() {
        this.disable();
    }
}

const constraintVisualizer = new ConstraintVisualizer(constraintManager);
export default constraintVisualizer;