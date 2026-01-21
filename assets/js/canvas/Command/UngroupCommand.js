import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";
import LockedGroup from "../Canvas/Component/LockedGroup";

class UngroupCommand extends Command {
    constructor(group) {
        super();
        this.groupId = group.id();
        this.nodes = group.children.filter(child => child.name() !== 'group-background');
    }

    execute() {
        const layer = canvasState.layer;

        const group = layer.findOne('#' + this.groupId);
        if (!group) return;

        const childrenToFree = group.children.filter(child => child.name() !== 'group-background');

        childrenToFree.forEach(child => {
            const childAbsolutePos = child.getAbsolutePosition();
            child.moveTo(layer);
            child.setAbsolutePosition({
                x: childAbsolutePos.x,
                y: childAbsolutePos.y
            });
            child.draggable(true);
        });

        group.destroy();
        canvasState.transformer.nodes(childrenToFree);
        layer.batchDraw();
    }

    undo() {
        const layer = canvasState.layer;
        const lockedGroup = new LockedGroup(this.groupId);
        lockedGroup.addNodes(this.nodes).addIndicator()

        layer.add(lockedGroup);
        canvasState.transformer.nodes([]);
        layer.batchDraw();
    }
}

export default UngroupCommand;