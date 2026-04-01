import Command from './Command.js';
import canvasState from "../Canvas/CanvasState";
import { v4 as uuidv4 } from 'uuid';
import TextStrategy from "../Shape/Strategy/TextStrategy";
import GroupCommand from "./GroupCommand";
import ShapeFactory from "../Shape/ShapeFactory.js";
import ShapeType from "../Shape/ShapeType.js";
import Position from "../Geometry2D/Position.js";

class PasteCommand extends Command {
    constructor() {
        super();
        this.pastedNodes = [];
        this.offsetX = 50;
        this.offsetY = 50;
        this.shapeFactory = new ShapeFactory();
    }

    execute() {
        if (canvasState.clipboard.length === 0) {
            return;
        }

        const isPastingLockedGroup = canvasState.clipboard.some(item => item.isFromLockedGroup);

        const copyableTypes = ['rect', 'ellipse', 'line', 'text'];
        const newNodes = canvasState.clipboard
            .filter(nodeConfig => {
                const type = nodeConfig.type?.toLowerCase?.();
                return type && copyableTypes.includes(type);
            })
            .map(nodeConfig => {
                const newAttrs = { ...nodeConfig.attrs };
                newAttrs.id = uuidv4();
                newAttrs.x = (newAttrs.x || 0) + this.offsetX;
                newAttrs.y = (newAttrs.y || 0) + this.offsetY;
                const position = new Position(newAttrs.x, newAttrs.y);

                if (nodeConfig.type === 'Line') {
                    if (newAttrs.points && Array.isArray(newAttrs.points)) {
                        newAttrs.points = newAttrs.points.map((coord, index) => {
                            return index % 2 === 0 ? coord + this.offsetX : coord + this.offsetY;
                        });
                    }
                }

                let shapeType = nodeConfig.type.toLowerCase();
                if (shapeType === 'text') shapeType = ShapeType.TEXT;
                let newNode = this.shapeFactory.createShape(shapeType, position, newAttrs);

                if (newNode) {
                    canvasState.layer.add(newNode);
                }

                return newNode;
            })
            .filter(Boolean);

        this.pastedNodes = newNodes;

        if (isPastingLockedGroup && newNodes.length > 0) {
            const groupCommand = new GroupCommand(newNodes);
            canvasState.execute(groupCommand);
        } else {
            canvasState.transformer.nodes(newNodes);
            canvasState.layer.batchDraw();
        }
    }

    undo() {
        this.pastedNodes.forEach(node => node.remove());
        canvasState.transformer.nodes([]);
        canvasState.layer.batchDraw();
    }
}

export default PasteCommand;
