import canvasState from "./Canvas/CanvasState.js";
import * as clipboardActions from "./ClipboardActions.js";
import { activateToolByKey } from "./toolbar.js";

/**
 * Gère les raccourcis clavier globaux pour le canvas.
 */
function setup() {
    window.addEventListener("keydown", handleKeydown, true);
}

function handleKeydown(e) {
    const key = e.key.toLowerCase();
    const isShortcut = e.ctrlKey || e.metaKey;

    // When editing text (textarea/input focused), let the browser handle C/V/X/A/Z/Y
    if (isTypingInEditableElement() && isShortcut) {
        return;
    }

    if (isShortcut) {
        switch (key) {
            case "z":
                e.preventDefault();
                e.shiftKey ? canvasState.redo() : canvasState.undo();
                break;
            case "y":
                e.preventDefault();
                canvasState.redo();
                break;
            case "a":
                e.preventDefault();
                clipboardActions.selectAll();
                break;
            case "c":
                e.preventDefault();
                clipboardActions.copy();
                break;
            case "x":
                e.preventDefault();
                clipboardActions.cut();
                break;
            case "v":
                e.preventDefault();
                clipboardActions.paste();
                break;
        }
        return;
    }

    if (!isTypingInEditableElement() && activateToolByKey(key)) {
        e.preventDefault();
    }
}

export function isTypingInEditableElement() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName?.toLowerCase();
    if (tag === "textarea" || el.isContentEditable) return true;
    if (tag === "input") {
        const type = (el.type || "text").toLowerCase();
        const textInputTypes = ["text", "search", "email", "url", "tel", "password", "number"];
        return textInputTypes.includes(type);
    }
    return false;
}

export default { setup, isTypingInEditableElement };
