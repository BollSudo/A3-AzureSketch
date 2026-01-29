import Command from "./Command";
import canvasState from "../Canvas/CanvasState";
import constraintManager from "../Constraint/ConstraintManager";

class TransformShapeCommand extends Command {
    constructor(shapes, initialTransforms) {
        super();
        this.shapes = shapes;
        this.initialTransforms = initialTransforms;
        this.finalTransforms = new Map();
        this.finalDimensions = new Map();

        this.shapes.forEach(shape => {
            this.finalTransforms.set(shape.id(), {
                x: shape.x(),
                y: shape.y(),
                scaleX: shape.scaleX(),
                scaleY: shape.scaleY(),
                rotation: shape.rotation(),
            });

            const dimensions = {};
            if (typeof shape.width === "function" && typeof shape.height === "function") {
                dimensions.width = shape.width();
                dimensions.height = shape.height();
            }
            if (typeof shape.radiusX === "function" && typeof shape.radiusY === "function") {
                dimensions.radiusX = shape.radiusX();
                dimensions.radiusY = shape.radiusY();
            }

            if (Object.keys(dimensions).length > 0) {
                this.finalDimensions.set(shape.id(), dimensions);
            }
        });
    }

    execute() {
        this.shapes.forEach(shape => {
            const finalTransform = this.finalTransforms.get(shape.id());

            shape.x(finalTransform.x);
            shape.y(finalTransform.y);
            shape.scaleX(finalTransform.scaleX);
            shape.scaleY(finalTransform.scaleY);
            shape.rotation(finalTransform.rotation);

            const finalDimensions = this.finalDimensions.get(shape.id());
            if (finalDimensions) {
                if (typeof finalDimensions.width !== "undefined" && typeof shape.width === "function") {
                    shape.width(finalDimensions.width);
                }
                if (typeof finalDimensions.height !== "undefined" && typeof shape.height === "function") {
                    shape.height(finalDimensions.height);
                }
                if (typeof finalDimensions.radiusX !== "undefined" && typeof shape.radiusX === "function") {
                    shape.radiusX(finalDimensions.radiusX);
                }
                if (typeof finalDimensions.radiusY !== "undefined" && typeof shape.radiusY === "function") {
                    shape.radiusY(finalDimensions.radiusY);
                }
            }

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

            if (initialTransform.width) shape.width(initialTransform.width);
            if (initialTransform.height) shape.height(initialTransform.height);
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
