import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";

class CopyCommand extends Command {
    constructor(selectedNodes) {
        super();
        this.selectedNodes = selectedNodes;
        this.previousClipboard = null;
    }

    execute() {
        this.previousClipboard = [...canvasState.clipboard];
        canvasState.clipboard = [];
        const isLockedGroup = this.selectedNodes.length === 1 &&
            this.selectedNodes[0].name() === 'locked-group' &&
            this.selectedNodes[0].getAttr('locked') === true;

        const isCopyableShape = (node) =>
            node.getClassName?.() !== 'Transformer' &&
            node.name?.() !== 'group-background';

        if (isLockedGroup) {
            const lockedGroup = this.selectedNodes[0];
            lockedGroup.children.forEach(child => {
                if (!isCopyableShape(child)) return;
                const nodeConfigToCopy = {
                    type: child.getClassName(),
                    attrs: child.getAttrs(),
                    isFromLockedGroup: true
                };
                canvasState.clipboard.push(nodeConfigToCopy);
            });
        } else {
            this.selectedNodes.forEach(node => {
                if (!isCopyableShape(node)) return;
                const nodeConfigToCopy = {
                    type: node.getClassName(),
                    attrs: node.getAttrs()
                };
                canvasState.clipboard.push(nodeConfigToCopy);
            });
        }
    }

    undo() {
        canvasState.clipboard = this.previousClipboard;
    }
}

export default CopyCommand;
