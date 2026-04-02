/** Layout helpers for Konva.Text (line count follows width + wrap). */

const MIN_HEIGHT = 24;

/**
 * Extra pixels below the last line: getHeight() uses line slots (fontSize * lineHeight per line)
 * from _setTextData, but _sceneFunc draws with font metrics (descenders extend past that slot).
 * Without this, the last line can clip after width reflow / auto-height sync.
 */
function lastLineDescentSlack(textNode) {
    if (typeof textNode.measureSize !== "function") {
        return Math.max(1, Math.ceil(textNode.fontSize() * 0.12));
    }
    const m = textNode.measureSize("Mgjpqy");
    const desc =
        (m.fontBoundingBoxDescent ?? m.actualBoundingBoxDescent ?? 0);
    if (desc > 0) {
        return Math.max(1, Math.ceil(desc * 0.55));
    }
    return Math.max(1, Math.ceil(textNode.fontSize() * 0.12));
}

/**
 * When height is a number, Konva's _setTextData uses fixedHeight and stops adding lines once
 * the box would overflow — so textArr only reflects truncated layout. Measuring with
 * height('auto') lays out all wrapped lines; then we apply the final pixel height.
 *
 * @param {Konva.Text} textNode
 * @param {{ floor?: number }} [opts] Minimum height (e.g. after manual corner resize).
 */
export function syncKonvaTextHeightToContent(textNode, opts = {}) {
    if (!textNode || textNode.getClassName?.() !== "Text") return;
    textNode.height("auto");
    const layoutHeight = textNode.getHeight();
    const slack = lastLineDescentSlack(textNode);
    const natural = Math.ceil(layoutHeight + slack);
    const merged = opts.floor != null ? Math.max(natural, Math.ceil(opts.floor)) : natural;
    textNode.height(Math.max(MIN_HEIGHT, merged));
}
