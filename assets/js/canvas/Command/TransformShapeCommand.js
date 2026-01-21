import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import constraintManager from "../Constraint/ConstraintManager";

class TransformShapeCommand extends Command {
    constructor(shapes, initialTransforms) {
        super();
        this.shapes = shapes;
        this.initialTransforms = initialTransforms;
        this.finalTransforms = new Map();

        this.shapes.forEach(shape => {
            this.finalTransforms.set(shape.id(), {
                x: shape.x(),
                y: shape.y(),
                scaleX: shape.scaleX(),
                scaleY: shape.scaleY(),
                rotation: shape.rotation(),
            });
        });
    }

    execute() {
        this.shapes.forEach(shape => {
            const finalTransform = this.finalTransforms.get(shape.id());

            shape.scaleX(finalTransform.scaleX);
            shape.scaleY(finalTransform.scaleY);
            shape.rotation(finalTransform.rotation);
            this.updateShapeProps(shape);

        });
        this.updateConstraintSystem();
    }

    undo() {
        this.shapes.forEach(shape => {
            const initialTransform = this.initialTransforms.get(shape.id());
            shape.x(initialTransform.x);
            shape.y(initialTransform.y);
            shape.scaleX(initialTransform.scaleX);
            shape.scaleY(initialTransform.scaleY);
            shape.rotation(initialTransform.rotation);
            shape.width(initialTransform.width);
            shape.height(initialTransform.height);
        });
        this.updateConstraintSystem();
    }

    /**
     * Needed to update shape properties after transformation (Konva does not update all properties after transformation)
     * Reset shape scale to 1.
     * @param shape
     */
    updateShapeProps(shape) {
        if (typeof shape.width === "function" && typeof shape.height === "function") {
            shape.width(shape.width() * shape.scaleX());
            shape.height(shape.height() * shape.scaleY());
            shape.scaleX(1);
            shape.scaleY(1);
        }
        if (typeof shape.radiusX === "function" && typeof shape.radiusY === "function") {
            shape.radiusX(shape.radiusX() * shape.scaleX());
            shape.radiusY(shape.radiusY() * shape.scaleY());
            shape.scaleX(1);
            shape.scaleY(1);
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
