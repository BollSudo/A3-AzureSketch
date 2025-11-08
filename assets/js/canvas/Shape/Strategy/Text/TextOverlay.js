import canvasState from "../../../Canvas/CanvasState.js";
import { getTextMetrics } from "./TextMetrics.js";

export function createTextOverlay({ textNode, layer, showTransformer, hideTransformer }) {
    const stage = canvasState.stage;
    if (!stage) {
        throw new Error("Canvas stage is not initialized");
    }

    const namespace = `.text-overlay-${textNode._id}`;
    const originalText = textNode.text();

    showTransformer();
    textNode.hide();

    const textarea = document.createElement("textarea");
    textarea.value = originalText;
    textarea.style.position = "absolute";
    textarea.style.border = "none";
    textarea.style.padding = "0px";
    textarea.style.margin = "0px";
    textarea.style.overflow = "hidden";
    textarea.style.background = "transparent";
    textarea.style.outline = "none";
    textarea.style.resize = "none";
    textarea.style.transformOrigin = "left top";
    textarea.style.zIndex = "9999";
    textarea.style.whiteSpace = "pre-wrap";
    textarea.style.wordWrap = "break-word";

    document.body.appendChild(textarea);
    textNode._activeTextarea = textarea;

    const updatePosition = () => {
        const metrics = getTextMetrics(textNode);
        const {
            screenTopLeft,
            textareaWidth,
            textareaHeight,
            screenFontSize,
            transformOrigin,
            rotation,
        } = metrics;

        textarea.style.top = `${screenTopLeft.y}px`;
        textarea.style.left = `${screenTopLeft.x}px`;
        textarea.style.width = `${textareaWidth}px`;
        textarea.style.minHeight = `${textareaHeight}px`;
        textarea.style.fontSize = `${screenFontSize}px`;
        textarea.style.lineHeight = textNode.lineHeight();
        textarea.style.fontFamily = textNode.fontFamily();
        textarea.style.textAlign = textNode.align();
        textarea.style.color = textNode.fill();
        textarea.style.transformOrigin = `${transformOrigin.x}px ${transformOrigin.y}px`;
        textarea.style.transform = rotation ? `rotateZ(${rotation}deg)` : "";
    };

    const adjustHeight = () => {
        textarea.style.height = "auto";
        const minHeight = parseFloat(textarea.style.minHeight) || 24;
        textarea.style.height = `${Math.max(minHeight, textarea.scrollHeight + 3)}px`;
    };

    const handleInput = () => {
        textNode.text(textarea.value);
        adjustHeight();
        updatePosition();
        layer.batchDraw();
    };

    const exitEditMode = (save = true) => {
        if (!textNode.isEditing) {
            return;
        }

        stage.off(`wheel${namespace}`, handleZoomPan);
        stage.off(`dragmove${namespace}`, handleZoomPan);
        window.removeEventListener("click", handleOutsidePointer);
        window.removeEventListener("touchstart", handleOutsidePointer);
        textarea.removeEventListener("input", handleInput);
        textarea.removeEventListener("keydown", handleKeydown);

        if (textarea.parentNode) {
            textarea.parentNode.removeChild(textarea);
        }

        const transformerInstance = textNode._localTransformer?._textTransformerInstance;

        if (save) {
            textNode.text(textarea.value);
        } else {
            textNode.text(originalText);
        }

        const finalText = textNode.text();
        const shouldRemove = save && (!finalText || finalText.trim() === "");

        if (shouldRemove) {
            if (transformerInstance) {
                transformerInstance.destroy();
            }
            textNode.destroy();
            layer.batchDraw();
            textNode.isEditing = false;
            textNode._activeTextarea = null;
            textNode.updateTextareaPosition = null;
            textNode.exitEditMode = null;
            return;
        }

        textNode.show();
        hideTransformer();

        textNode.isEditing = false;
        textNode._activeTextarea = null;
        textNode.updateTextareaPosition = null;
        textNode.exitEditMode = null;

        layer.batchDraw();
    };

    const handleKeydown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            exitEditMode(true);
        } else if (event.key === "Escape") {
            event.preventDefault();
            exitEditMode(false);
        }
    };

    let isEditorJustOpened = true;
    const handleOutsidePointer = (event) => {
        if (isEditorJustOpened) {
            isEditorJustOpened = false;
            return;
        }

        if (event.target !== textarea) {
            exitEditMode(true);
        }
    };

    const handleZoomPan = () => {
        if (textarea.parentNode && textNode.isEditing) {
            updatePosition();
        }
    };

    textarea.addEventListener("input", handleInput);
    textarea.addEventListener("keydown", handleKeydown);
    window.addEventListener("click", handleOutsidePointer);
    window.addEventListener("touchstart", handleOutsidePointer);
    stage.on(`wheel${namespace}`, handleZoomPan);
    stage.on(`dragmove${namespace}`, handleZoomPan);

    updatePosition();
    adjustHeight();
    textarea.focus();
    textarea.select();

    setTimeout(() => {
        isEditorJustOpened = false;
    }, 200);

    return {
        textarea,
        updatePosition,
        exitEditMode,
    };
}

