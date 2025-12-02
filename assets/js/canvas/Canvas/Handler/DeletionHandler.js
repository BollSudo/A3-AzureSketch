import canvasState from "../CanvasState";

class DeletionHandler {

    delete(e) {
        const { stage, layer, currentSelectedGroup, transformer } = canvasState;
        const target = e.target;
        if (!target || target === stage || target === layer || !target.hasName('shape')) return;

        target.destroy();

        if (currentSelectedGroup?.children.includes(target)) {
            transformer.nodes([]);
            canvasState.currentSelectedGroup = null;
        }

        layer.draw();

        canvasState.saveHistory();
    }

}

export default DeletionHandler