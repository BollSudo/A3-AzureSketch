import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";
import LockedGroup from "../Canvas/Component/LockedGroup";

class GroupCommand extends Command {
    constructor(nodesToGroup) {
        super();
        this.nodes = nodesToGroup;
        this.groupId = `group-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    }

    execute() {
        const layer = canvasState.layer;
        const lockedGroup = new LockedGroup(this.groupId);
        lockedGroup.addNodes(this.nodes).addIndicator();

        layer.add(lockedGroup);
        canvasState.transformer.nodes([]);
        layer.batchDraw();
    }

    undo() {
        const layer = canvasState.layer;
        const group = layer.findOne('#' + this.groupId);
        if (!group) return;

        const children = group.children.filter(child => child.name() !== 'group-background');

        children.forEach(child => {
            const childAbsolutePos = child.getAbsolutePosition();
            child.moveTo(layer);
            child.setAbsolutePosition({
                x: childAbsolutePos.x,
                y: childAbsolutePos.y
            });
            child.draggable(true);
        });

        group.destroy();
        canvasState.transformer.nodes(children);
        layer.batchDraw();
    }
}

export default GroupCommand;