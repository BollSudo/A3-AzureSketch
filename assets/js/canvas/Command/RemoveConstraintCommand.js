import Command from './Command.js';
import constraintManager from "../Constraint/ConstraintManager";
import canvasState from "../Canvas/CanvasState";
import ConstraintType from "../Constraint/Enums/ConstraintType";
import ShapeFactory from "../Shape/ShapeFactory";
import ShapeType from "../Shape/ShapeType";
import Position from "../Geometry2D/Position";

class RemoveConstraintCommand extends Command {
    constructor(constraintId) {
        super();
        this.constraintId = constraintId;
        this.constraint = null;
        this.removedConnectorLineInfo = null;
    }

    execute() {
        this.constraint = constraintManager.getConstraint(this.constraintId);
        if (this.constraint) {
            if (this.constraint.type === ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR) {
                const lineShape = canvasState.stage.findOne(`#${this.constraint.shapeIds[2]}`);
                if (lineShape) {
                    this.removedConnectorLineInfo = { attrs: lineShape.getAttrs() };
                }
            }
            constraintManager.removeConstraintAndConnections(this.constraintId);
            constraintManager.panel.render();
        }
    }

    undo() {
        if (this.constraint) {
            if (this.constraint.type === ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR) {
                this.redrawConnector();
            }
            this.restoreConstraint();
            constraintManager.panel.render();
        }
    }

    redrawConnector() {
        if (!this.removedConnectorLineInfo) return;

        const shapeFactory = new ShapeFactory();
        const newLine = shapeFactory.createShape(ShapeType.LINE, new Position(0, 0),
            { points: [0, 0, 0, 0], name: "connector-line" });

        newLine.setAttrs(this.removedConnectorLineInfo.attrs);
        canvasState.layer.add(newLine);
    }

    restoreConstraint() {
        const shapes = this.constraint.shapeIds.map(id => canvasState.stage.findOne(`#${id}`));

        if (shapes.every(s => s)) {
            const newConstraint = constraintManager.addConstraint(this.constraint.type, shapes);

            if (newConstraint) {
                this.constraintId = newConstraint.id;
                this.constraint = newConstraint;

                shapes[0].fire("constraint-apply", {
                    constraintType: newConstraint.type,
                    shapes: shapes,
                    constraintId: newConstraint.id
                });
            }
        } else {
            console.error("Could not re-add constraint, one or more shapes not found.", this.constraint);
        }
    }
}

export default RemoveConstraintCommand;