class ZIndexHandler {

    moveToTop(nodes) {
        nodes.forEach(node => node.moveToTop());
    }

    moveToBottom(nodes) {
        nodes.forEach(node => node.moveToBottom());
    }
}

export default ZIndexHandler