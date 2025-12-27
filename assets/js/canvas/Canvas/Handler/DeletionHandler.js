import canvasState from "../CanvasState";
import constraintManager from "../../Constraint/ConstraintManager";

class DeletionHandler {

    delete(e) {
        const { stage, layer, currentSelectedGroup, transformer } = canvasState;
        const target = e.target;
        if (!target || target === stage || target === layer || !target.hasName('shape')) return;

        this.deleteShape(target);

        if (currentSelectedGroup?.children.includes(target)) {
            transformer.nodes([]);
            canvasState.currentSelectedGroup = null;
        }

        layer.draw();

        canvasState.saveHistory();
    }

    /**
     * Deletes a given shape and removes all constraints and variables associated to it
     * @param shape valid Konva shape
     */
    deleteShape(shape) {
        constraintManager.handleShapeDeletion(shape);
        shape.destroy();
    }

}

export default DeletionHandler