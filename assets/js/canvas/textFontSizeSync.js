import canvasState from "./Canvas/CanvasState.js";
import TextStrategy from "./Shape/Strategy/TextStrategy.js";
import SetTextFontSizeCommand from "./Command/SetTextFontSizeCommand.js";

export const TEXT_FONT_SIZE_MIN = 6;
export const TEXT_FONT_SIZE_MAX = 500;

export function clampToolbarFontSize(raw) {
    const v = Math.round(Number(String(raw).replace(",", ".")));
    if (!Number.isFinite(v)) {
        return canvasState.textFontSize;
    }
    return Math.min(TEXT_FONT_SIZE_MAX, Math.max(TEXT_FONT_SIZE_MIN, v));
}

export function collectTextFontTargets() {
    const out = [];
    const seen = new Set();
    const add = (n) => {
        if (!n || !n.getClassName || n.getClassName() !== "Text") return;
        const id = n.id();
        if (!id || seen.has(id)) return;
        seen.add(id);
        out.push(n);
    };

    const w = TextStrategy.currentEditingWrapper;
    if (w?.isEditing && w.textNode) {
        add(w.textNode);
    }
    (canvasState.transformer?.nodes() || []).forEach(add);
    return out;
}

export function commitTextFontSize(rawSize) {
    const px = clampToolbarFontSize(rawSize);
    const prevDefault = canvasState.textFontSize;
    const targets = collectTextFontTargets();
    canvasState.execute(new SetTextFontSizeCommand(targets, px, prevDefault));
    return px;
}
