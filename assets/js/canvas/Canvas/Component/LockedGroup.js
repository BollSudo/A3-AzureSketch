import Konva from "konva";
import AbstractComponent from "./AbstractComponent";
import LockedGroupIndicator from "./LockedGroupIndicator";

class LockedGroup extends AbstractComponent {
    constructor(id) {
        super();
        const lockedGroup = new Konva.Group({
            id: id,
            draggable: false,
            name: "locked-group",
            locked: true,
            listening: true
        });

        lockedGroup.on('contextmenu', (e) => {
            e.evt.preventDefault();
            if (window.eventManager && window.eventManager.handleContextMenu) {
                window.eventManager.handleContextMenu(e)
            }
        });

        lockedGroup.addNodes = function(nodes) {
            nodes.forEach(node => {
                node.moveTo(this);
                node.draggable(false);
            });
            return this;
        }

        // Must be applied after all nodes are added
        lockedGroup.addIndicator = function() {
            const clientRect = this.getClientRect({ skipTransform: true });
            const bgRect = new LockedGroupIndicator(clientRect);
            this.add(bgRect);
            bgRect.moveToBottom();
            return this;
        }

        return lockedGroup;
    }
}

export default LockedGroup;