import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";
import constraintManager from "../Constraint/ConstraintManager";
import ShapeFactory from "../Shape/ShapeFactory";
import ShapeType from "../Shape/ShapeType";
import Position from "../Geometry2D/Position";
import ConstraintType from "../Constraint/Enums/ConstraintType";

class RemoveShapeCommand extends Command {
    constructor(shape) {
        super();
        this.shape = shape;
        this.removedConstraints = [];
        this.removedConnectorLinesInfo = [];
    }

    execute() {
        this.removedConstraints = constraintManager.getAllConstraints([this.shape.id()]);
        this.removedConstraints.forEach(constraint => {
            if (constraint.type === ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR) {
                const lineShape = canvasState.stage.findOne(`#${constraint.shapeIds[2]}`);
                if (lineShape) {
                    this.removedConnectorLinesInfo.push({ attrs: lineShape.getAttrs() });
                }
            }
        });

        constraintManager.handleShapeDeletion(this.shape);
        this.shape.remove();
        canvasState.transformer.nodes([]);
    }

    undo() {
        this.redrawConnectors();
        canvasState.layer.add(this.shape);
        this.restoreConstraints();
        canvasState.transformer.nodes([this.shape]);
    }

    redrawConnectors() {
        const shapeFactory = new ShapeFactory();
        this.removedConnectorLinesInfo.forEach(lineInfo => {
            const newLine = shapeFactory.createShape(ShapeType.LINE, new Position(0, 0),
                { points: [0, 0, 0, 0], name: "connector-line" });
            newLine.setAttrs(lineInfo.attrs);
            canvasState.layer.add(newLine);
        });
        this.removedConnectorLinesInfo = [];
    }

    restoreConstraints() {
        this.removedConstraints.forEach(constraint => {
            const shapes = constraint.shapeIds.map(id => canvasState.stage.findOne(`#${id}`));
            if (shapes.every(s => s)) {
                if (constraintManager.addConstraint(constraint.type, shapes)) {
                    shapes[0].fire("constraint-apply", { constraintType: constraint.type, shapes: shapes });
                }
            } else {
                console.error("Could not re-add constraint, one or more shapes not found.", constraint);
            }
        });
    }
}

export default RemoveShapeCommand;
