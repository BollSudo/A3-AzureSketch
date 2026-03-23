import canvasState from "./Canvas/CanvasState.js";
import CopyCommand from "./Command/CopyCommand.js";
import CutCommand from "./Command/CutCommand.js";
import PasteCommand from "./Command/PasteCommand.js";

/**
 * Actions partagées pour copier, couper, coller et tout sélectionner.
 * Utilisées par le menu contextuel et les raccourcis clavier.
 */

export function copy(nodes = null) {
    const selectedNodes = nodes ?? canvasState.transformer?.nodes() ?? [];
    if (selectedNodes.length === 0) return;
    canvasState.execute(new CopyCommand(selectedNodes));
}

export function cut(nodes = null) {
    const selectedNodes = nodes ?? canvasState.transformer?.nodes() ?? [];
    const isLockedGroup = selectedNodes.length === 1 &&
        selectedNodes[0].name() === 'locked-group' &&
        selectedNodes[0].getAttr('locked') === true;
    if (selectedNodes.length > 0 && !isLockedGroup) {
        canvasState.execute(new CutCommand(selectedNodes));
    }
}

export function paste() {
    if (canvasState.clipboard.length === 0) return;
    canvasState.execute(new PasteCommand());
}

export function selectAll() {
    const layer = canvasState.layer;
    if (!layer) return;

    const selectableNodes = layer.children?.filter(child => {
        if (child === canvasState.selectionRectangle) return false;
        if (typeof child.name === 'function' && child.name() === 'connector-line') return false;
        if (child.getClassName?.() === 'Transformer') return false;
        return true;
    }) ?? [];

    if (selectableNodes.length === 0) return;

    selectableNodes.forEach(node => {
        if (node.draggable) node.draggable(true);
    });
    canvasState.transformer.nodes(selectableNodes);
    canvasState.currentSelection = selectableNodes;
    canvasState.currentSelectedGroup = null;
    if (window.eventManager?.selectionHandler?.updateTransformerAnchors) {
        window.eventManager.selectionHandler.updateTransformerAnchors(selectableNodes);
    }
    canvasState.layer.batchDraw();
}
