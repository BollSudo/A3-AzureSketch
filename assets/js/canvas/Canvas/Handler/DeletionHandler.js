import canvasState from "../CanvasState";
import RemoveShapeCommand from "../../Command/RemoveShapeCommand";
import CustomText from "../../Shape/CustomText";

class DeletionHandler {

    delete(e) {
        const { stage, layer, transformer } = canvasState;
        const selectedNodes = transformer.nodes();

        if (selectedNodes.length > 0) {
            //transformer.nodes().forEach(node => canvasState.execute(new RemoveShapeCommand(node)));
            transformer.nodes([]);
        } else {
            let target = e.target;
            if (!target || target === stage || target === layer || !(target.hasName('shape') || target.hasName('text')) ) return;
            const newTarget = CustomText.getParentNode(target);
            this.deleteShape(newTarget ?? target);
        }

        layer.draw();
    }

    /**
     * Deletes a given shape and removes all constraints and variables associated to it
     * @param shape valid Konva shape
     */
    deleteShape(shape) {
        canvasState.execute(new RemoveShapeCommand(shape));
    }

}

export default DeletionHandler;