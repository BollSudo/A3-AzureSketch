import Command from './Command.js';
import constraintManager from "../Constraint/ConstraintManager";

class MoveShapeCommand extends Command {
    constructor(shapes, oldPositions, newPositions) {
        super();
        this.shapes = shapes;
        this.oldPositions = oldPositions;
        this.newPositions = newPositions;
    }

    execute() {
        this.shapes.forEach((shape, index) => {
            const newPos = this.newPositions[index];
            shape.position(newPos);
            this.updateConstraintSystem(shape, newPos);
        });
    }

    undo() {
        this.shapes.forEach((shape, index) => {
            const oldPos = this.oldPositions[index];
            shape.position(oldPos);
            this.updateConstraintSystem(shape, oldPos);
        });
    }

    updateConstraintSystem(shape, newPos) {
        const xVar = constraintManager.variables.get(`${shape.id()}:x`);
        const yVar = constraintManager.variables.get(`${shape.id()}:y`);

        if (xVar) {
            xVar.setValue(newPos.x);
            constraintManager.solve(xVar);
        }
        if (yVar) {
            yVar.setValue(newPos.y);
            constraintManager.solve(yVar);
        }
    }
}

export default MoveShapeCommand;
