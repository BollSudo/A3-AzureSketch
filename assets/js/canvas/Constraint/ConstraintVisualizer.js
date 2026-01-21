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
            // TODO
        });
        stage.on('dragend.constraintViz', () => {
            // TODO
        });
        stage.on('mousedown.constraintViz touchstart.constraintViz', (e) => {
            if (e.target === stage) {
                // TODO
            }
        });
    }
}