import Command from './Command.js';
import constraintManager from "../Constraint/ConstraintManager";
import canvasState from "../Canvas/CanvasState";
import ConstraintType from "../Constraint/Enums/ConstraintType";
import ShapeFactory from "../Shape/ShapeFactory";
import ShapeType from "../Shape/ShapeType";
import Position from "../Geometry2D/Position";

class AddConstraintCommand extends Command {
    constructor(type, shapes) {
        super();
        this.type = type;
        this.shapes = shapes;
        this.constraint = null;
        this.line = null;
    }

    execute() {
        if (this.type === ConstraintType.CONNECTOR.constraints.LINE_CONNECTOR) {
            const [shapeOne, shapeTwo] = this.shapes;
            const shapeFactory = new ShapeFactory();
            this.line = shapeFactory.createShape(ShapeType.LINE, new Position(0, 0),
                { points: [0, 0, 0, 0], name: "connector-line" });
            const connectorId = 'connector-' + this.line.id();
            this.line.id(connectorId);
            this.constraint = constraintManager.addConstraint(this.type, [shapeOne, shapeTwo, this.line]);
            if (this.constraint) {
                canvasState.layer.add(this.line);
                this.line.moveToBottom();
            }
        } else {
            this.constraint = constraintManager.addConstraint(this.type, this.shapes);
        }

        if (this.constraint) {
            this.shapes[0].fire("constraint-apply", { constraintType: this.type, shapes: this.shapes, constraintId: this.constraint.id });
        } else {
            console.warn("Constraint could not be added.");
        }
    }

    undo() {
        if (this.constraint) {
            constraintManager.removeConstraintAndConnections(this.constraint.id);
            if (this.line) {
                this.line.destroy();
            }
        }
    }
}

export default AddConstraintCommand;
