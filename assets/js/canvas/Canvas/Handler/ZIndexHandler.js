import canvasState from "../CanvasState.js";

class ZIndexHandler {

    moveToTop(nodes) {
        nodes.forEach(node => {

            node.moveToTop();

            const transformer = node.getAttr('groupTransformer');
            if (transformer) {
                transformer.moveTo(node.getLayer());
                transformer.moveToTop();
            }

        });

        canvasState.layer.batchDraw();
        canvasState.saveHistory();

    }

    moveToBottom(nodes) {
        nodes.forEach(node => {

            node.moveToBottom();

            const transformer = node.getAttr('groupTransformer');
            if (transformer) {
                transformer.moveTo(node.getLayer());
                transformer.moveToBottom();
                transformer.moveUp();
            }

        });

        canvasState.layer.batchDraw();
        canvasState.saveHistory();

    }
}

export default ZIndexHandler;
