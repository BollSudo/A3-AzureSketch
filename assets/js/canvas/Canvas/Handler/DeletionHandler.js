import canvasState from "../CanvasState";
import constraintManager from "../../Constraint/ConstraintManager";

class DeletionHandler {

    delete(e) {
        const { stage, layer, currentSelectedGroup, transformer } = canvasState;
        const target = e.target;
        if (!target || target === stage || target === layer || !target.hasName('shape')) return;

        constraintManager.handleShapeDeletion(target);
        target.destroy();

        if (currentSelectedGroup?.children.includes(target)) {
            transformer.nodes([]);
            canvasState.currentSelectedGroup = null;
        }

        layer.draw();
    }

}

export default DeletionHandler