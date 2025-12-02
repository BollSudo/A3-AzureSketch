import canvasState from "../CanvasState";

class ZIndexHandler {

    moveToTop(nodes) {
        nodes.forEach(node => node.moveToTop());
        canvasState.saveHistory();
    }

    moveToBottom(nodes) {
        nodes.forEach(node => node.moveToBottom());
        canvasState.saveHistory();
    }
}

export default ZIndexHandler