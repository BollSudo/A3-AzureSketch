import canvasState from "../CanvasState";
import RemoveShapeCommand from "../../Command/RemoveShapeCommand";

class DeletionHandler {

    delete(e) {
        const { stage, layer, transformer } = canvasState;
        const selectedNodes = transformer.nodes();

        if (selectedNodes.length > 0) {
            //transformer.nodes().forEach(node => canvasState.execute(new RemoveShapeCommand(node)));
            transformer.nodes([]);
        } else {
            const target = e.target;
            if (!target || target === stage || target === layer || !target.hasName('shape')) return;
            this.deleteShape(target);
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