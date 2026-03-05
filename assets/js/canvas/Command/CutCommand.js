import Command from './Command.js';
import CopyCommand from './CopyCommand.js';
import RemoveShapeCommand from './RemoveShapeCommand.js';
import canvasState from '../Canvas/CanvasState.js';

/**
 * Cut = Copy + Delete. A single atomic operation for undo/redo.
 */
class CutCommand extends Command {
    constructor(selectedNodes) {
        super();
        this.copyCommand = new CopyCommand(selectedNodes);
        this.removeCommands = selectedNodes.map(node => new RemoveShapeCommand(node));
    }

    execute() {
        this.copyCommand.execute();
        this.removeCommands.forEach(cmd => cmd.execute());
    }

    undo() {
        [...this.removeCommands].reverse().forEach(cmd => cmd.undo());
        this.copyCommand.undo();
        const restoredShapes = this.removeCommands.map(c => c.shape);
        canvasState.transformer.nodes(restoredShapes);
    }
}

export default CutCommand;
