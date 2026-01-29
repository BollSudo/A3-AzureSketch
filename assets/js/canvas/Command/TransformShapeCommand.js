import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import constraintManager from "../Constraint/ConstraintManager";

class TransformShapeCommand extends Command {
    constructor(shapes, initialTransforms) {
        super();
        this.shapes = shapes;
        this.initialTransforms = initialTransforms;
        this.finalStates = new Map();

        this.shapes.forEach(shape => {
            this.finalStates.set(shape.id(), this.getShapeSnapshot(shape));
        });
    }

    getShapeSnapshot(shape) {
        const state = {
            x: shape.x(),
            y: shape.y(),
            scaleX: shape.scaleX(),
            scaleY: shape.scaleY(),
            rotation: shape.rotation(),
        };

        if (shape.width) state.width = shape.width();
        if (shape.height) state.height = shape.height();
        if (shape.radiusX) state.radiusX = shape.radiusX();
        if (shape.radiusY) state.radiusY = shape.radiusY();
        if (typeof shape.fontSize === "function") state.fontSize = shape.fontSize();

        return state;
    }

    applyState(shape, state) {
        shape.setAttrs({
            x: state.x,
            y: state.y,
            scaleX: state.scaleX,
            scaleY: state.scaleY,
            rotation: state.rotation
        });

        if (state.width !== undefined) shape.width(state.width);
        if (state.height !== undefined) shape.height(state.height);
        if (state.radiusX !== undefined) shape.radiusX(state.radiusX);
        if (state.radiusY !== undefined) shape.radiusY(state.radiusY);
        if (state.fontSize !== undefined && typeof shape.fontSize === "function") shape.fontSize(state.fontSize);

        this.updateShapeProps(shape);
    }

    execute() {
        this.shapes.forEach(shape => {
            const state = this.finalStates.get(shape.id());
            this.applyState(shape, state);
        });
        this.updateConstraintSystem();
    }

    undo() {
        this.shapes.forEach(shape => {
            const state = this.initialTransforms.get(shape.id());
            this.applyState(shape, state);
        });
        this.updateConstraintSystem();
    }

    /**
     * Needed to update shape properties after transformation (Konva does not update all properties after transformation)
     * Reset shape scale to 1.
     * @param shape
     */
    updateShapeProps(shape) {
        const sX = shape.scaleX();
        const sY = shape.scaleY();

        if (sX === 1 && sY === 1) return;

        // Ellipse
        if (typeof shape.radiusX === "function" && typeof shape.radiusY === "function") {
            shape.radiusX(shape.radiusX() * Math.abs(sX));
            shape.radiusY(shape.radiusY() * Math.abs(sY));
            shape.scaleX(sX < 0 ? -1 : 1);
            shape.scaleY(sY < 0 ? -1 : 1);
        }

        //  Rects, Text
        else if (typeof shape.width === "function" && typeof shape.height === "function") {
            shape.width(shape.width() * Math.abs(sX));
            shape.height(shape.height() * Math.abs(sY));
            shape.scaleX(sX < 0 ? -1 : 1);
            shape.scaleY(sY < 0 ? -1 : 1);
        }
    }

    updateConstraintSystem() {
        this.shapes.forEach(shape => {
            const variables = constraintManager.getAllVariables(shape);
            variables.forEach(variable => {
                const prop = variable.id.split(':')[1];
                if (prop) {
                    const newValue = shape.getAttr(prop);
                    variable.setValue(newValue);
                }
                constraintManager.solve(variable);
            });
        });
        canvasState.layer.batchDraw();
    }
}

export default TransformShapeCommand;
