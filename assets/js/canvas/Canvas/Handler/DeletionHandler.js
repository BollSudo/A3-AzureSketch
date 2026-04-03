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
            const shape = this.resolveShapeTarget(e.target);
            if (!shape || shape === stage || shape === layer) return;
            this.deleteShape(shape);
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

    resolveShapeTarget(node) {
        let current = node;
        while (current && current !== canvasState.stage) {
            if (typeof current.hasName === 'function' && current.hasName('shape')) {
                return current;
            }
            current = current.getParent ? current.getParent() : null;
        }
        return null;
    }

}

export default DeletionHandler;