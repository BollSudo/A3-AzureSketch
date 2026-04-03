import Command from './Command.js';

class ZIndexCommand extends Command {
    constructor(nodes, direction) {
        super();
        this.nodes = nodes;
        this.direction = direction;
        this.originalZIndexes = new Map();
    }

    execute() {
        this.nodes.forEach(node => {
            this.originalZIndexes.set(node.id(), node.getZIndex());
            if (this.direction === 'top') {
                node.moveToTop();
            } else {
                node.moveToBottom();
            }
        });
    }

    undo() {
        this.nodes.forEach(node => {
            const originalZIndex = this.originalZIndexes.get(node.id());
            if (originalZIndex !== undefined) {
                node.setZIndex(originalZIndex);
            }
        });
    }
}

export default ZIndexCommand;
