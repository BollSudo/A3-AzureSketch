class ZIndexHandler {

    static moveToTop(nodes) {
        nodes.forEach(node => node.moveToTop());
    }

    static moveToBottom(nodes) {
        nodes.forEach(node => node.moveToBottom());
    }
}

export default ZIndexHandler