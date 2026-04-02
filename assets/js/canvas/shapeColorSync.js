import canvasState from "./Canvas/CanvasState.js";
import TextStrategy from "./Shape/Strategy/TextStrategy.js";

const COLORABLE_CLASS = new Set(["Rect", "Ellipse", "Line", "Text"]);

/** Shapes whose fill/stroke can be edited from the toolbar (selection + text being edited). */
/** After changing Konva.Text fill while the HTML editor is open */
export function refreshEditingTextAppearance() {
    const w = TextStrategy.currentEditingWrapper;
    if (!w?.isEditing || !w.textNode || !w.activeTextarea) return;
    w.activeTextarea.style.color = w.textNode.fill();
    w.updateTextareaPosition?.();
    canvasState.layer.batchDraw();
}

export function collectShapeColorTargets() {
    const out = [];
    const seen = new Set();
    const add = (n) => {
        if (!n?.getClassName || !COLORABLE_CLASS.has(n.getClassName())) return;
        const id = n.id();
        if (!id || seen.has(id)) return;
        seen.add(id);
        out.push(n);
    };
    const w = TextStrategy.currentEditingWrapper;
    if (w?.isEditing && w.textNode) add(w.textNode);
    (canvasState.transformer?.nodes() || []).forEach(add);
    return out;
}

export function snapshotFillState(nodes) {
    return (nodes || []).map((node) => ({
        node,
        fill: node.fill(),
    }));
}

/** Live preview: match SetShapesStrokeCommand.execute stroke rules for Text */
export function applyStrokePreviewToNode(node, color) {
    if (!node?.getStage?.()) return;
    node.stroke(color);
    if (node.getClassName?.() === "Text") {
        if (node.strokeWidth() === 0) {
            node.strokeWidth(1);
        }
        if (typeof node.strokeEnabled === "function") {
            node.strokeEnabled(true);
        }
    }
}

export function snapshotStrokeState(nodes) {
    return (nodes || []).map((node) => ({
        node,
        stroke: node.stroke(),
        strokeWidth: node.strokeWidth(),
        strokeEnabled:
            typeof node.strokeEnabled === "function" ? node.strokeEnabled() : true,
    }));
}

/** HTML color input expects #rrggbb */
export function toHexForColorInput(value) {
    if (value == null || value === "" || value === "transparent") {
        return "#000000";
    }
    const s = String(value).trim();
    if (s.startsWith("#")) {
        if (s.length === 4) {
            const r = s[1];
            const g = s[2];
            const b = s[3];
            return `#${r}${r}${g}${g}${b}${b}`;
        }
        return s.length >= 7 ? s.slice(0, 7) : s;
    }
    const m = s.match(/\d+/g);
    if (m && m.length >= 3) {
        const [r, g, b] = m.map((x) =>
            Math.min(255, parseInt(x, 10))
                .toString(16)
                .padStart(2, "0")
        );
        return `#${r}${g}${b}`;
    }
    return "#000000";
}

export function syncColorPickersFromCanvas() {
    const fillEl = document.getElementById("fill-color-picker");
    const strokeEl = document.getElementById("stroke-color-picker");
    if (!fillEl || !strokeEl) return;

    const targets = collectShapeColorTargets();
    if (targets.length === 1) {
        fillEl.value = toHexForColorInput(targets[0].fill());
        strokeEl.value = toHexForColorInput(targets[0].stroke());
        return;
    }
    if (targets.length > 1) {
        const fills = [...new Set(targets.map((n) => toHexForColorInput(n.fill())))];
        const strokes = [...new Set(targets.map((n) => toHexForColorInput(n.stroke())))];
        if (fills.length === 1) fillEl.value = fills[0];
        if (strokes.length === 1) strokeEl.value = strokes[0];
        return;
    }
    fillEl.value = canvasState.fillColor;
    strokeEl.value = canvasState.strokeColor;
}
