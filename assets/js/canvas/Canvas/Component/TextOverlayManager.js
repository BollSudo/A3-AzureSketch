import canvasState from "../../Canvas/CanvasState.js";
import TextStrategy, { getTextMetrics, TEXT_CONSTANTS } from "../../Shape/Strategy/TextStrategy.js";
import { syncKonvaTextHeightToContent } from "../../Shape/utils/konvaTextLayout.js";
import UpdateTextCommand from "../../Command/UpdateTextCommand.js";
import AddShapeCommand from "../../Command/AddShapeCommand.js";

class TextOverlayManager {
    constructor({ textNode, wrapper, layer, showTransformer, hideTransformer }) {
        this.textNode = textNode;
        this.wrapper = wrapper;
        this.layer = layer;
        this.showTransformer = showTransformer;
        this.hideTransformer = hideTransformer;
        this.stage = canvasState.stage;
        if (!this.stage) throw new Error("Canvas stage is not initialized");

        this.namespace = `.text-overlay-${wrapper.id}`;
        this.originalText = textNode.text();
        this.textarea = null;
        this.isFirstPointerEvent = true;
    }

    create() {
        this.showTransformer();
        this.textNode.hide();

        this.textarea = document.createElement("textarea");
        this.textarea.value = this.originalText;
        this.applyTextareaStyles();

        document.body.appendChild(this.textarea);
        this.wrapper.activeTextarea = this.textarea;

        this.attachEventListeners();

        this.updatePosition();
        this.adjustHeight();
        this.textarea.focus();
        this.textarea.select();
        canvasState.stage?.fire("ui:refresh-font-toolbar");

        return {
            textarea: this.textarea,
            updatePosition: this.updatePosition.bind(this),
            exitEditMode: this.exitEditMode,
        };
    }

    applyTextareaStyles() {
        Object.assign(this.textarea.style, {
            position: "absolute",
            border: "none",
            padding: "0px",
            margin: "0px",
            overflow: "hidden",
            background: "transparent",
            outline: "none",
            resize: "none",
            transformOrigin: "left top",
            zIndex: TEXT_CONSTANTS.OVERLAY_Z_INDEX.toString(),
            whiteSpace: "pre-wrap",
            wordWrap: "break-word",
        });
    }

    updatePosition() {
        const m = getTextMetrics(this.textNode);
        const s = this.textarea.style;
        const n = this.textNode;
        s.top = `${m.screenTopLeft.y}px`;
        s.left = `${m.screenTopLeft.x}px`;
        s.width = `${m.textareaWidth}px`;
        s.minHeight = `${m.textareaHeight}px`;
        s.fontSize = `${m.screenFontSize}px`;
        s.lineHeight = n.lineHeight();
        s.fontFamily = n.fontFamily();
        s.textAlign = n.align();
        s.color = n.fill();
    }

    adjustHeight() {
        this.textNode.text(this.textarea.value);
        // Konva line count (textArr) reflects wrap at the current width. Do not infer lines from
        // textarea scrollWidth: for wrapped paragraphs without '\n', scrollWidth <= clientWidth
        // stays true for every line count, which previously forced a single-line height and clipped.
        syncKonvaTextHeightToContent(this.textNode);
        this.updatePosition();
        const m = getTextMetrics(this.textNode);
        this.textarea.style.minHeight = `${m.textareaHeight}px`;
        this.textarea.style.height = "auto";
        this.textarea.style.height = `${Math.max(m.textareaHeight, this.textarea.scrollHeight)}px`;
        this.layer.batchDraw();
    }

    handleInput = () => {
        this.adjustHeight();
    }

    handleKeydown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            this.exitEditMode(true);
        } else if (e.key === "Escape") {
            e.preventDefault();
            this.exitEditMode(false);
        }
    }

    handleFirstPointerEvent = (e) => {
        e.stopPropagation();
        this.isFirstPointerEvent = false;
        window.removeEventListener("click", this.handleFirstPointerEvent, true);
        window.removeEventListener("touchstart", this.handleFirstPointerEvent, true);
    }

    handleOutsidePointer = (e) => {
        if (e.target !== this.textarea) {
            this.exitEditMode(true);
        }
    }

    handleZoomPan = () => {
        if (this.textarea.parentNode && this.wrapper.isEditing) {
            this.updatePosition();
        }
    }

    attachEventListeners() {
        this.textarea.addEventListener("input", this.handleInput);
        this.textarea.addEventListener("keydown", this.handleKeydown);
        window.addEventListener("click", this.handleFirstPointerEvent, true);
        window.addEventListener("touchstart", this.handleFirstPointerEvent, true);
        window.addEventListener("click", this.handleOutsidePointer);
        window.addEventListener("touchstart", this.handleOutsidePointer);
        this.stage.on(`wheel${this.namespace}`, this.handleZoomPan);
        this.stage.on(`dragmove${this.namespace}`, this.handleZoomPan);
    }

    removeEventListeners() {
        this.stage.off(`wheel${this.namespace}`, this.handleZoomPan);
        this.stage.off(`dragmove${this.namespace}`, this.handleZoomPan);
        window.removeEventListener("click", this.handleFirstPointerEvent, true);
        window.removeEventListener("touchstart", this.handleFirstPointerEvent, true);
        window.removeEventListener("click", this.handleOutsidePointer);
        window.removeEventListener("touchstart", this.handleOutsidePointer);
        this.textarea?.removeEventListener("input", this.handleInput);
        this.textarea?.removeEventListener("keydown", this.handleKeydown);
    }

    exitEditMode = (save = true) => {
        if (!this.wrapper.isEditing) return;

        this.removeEventListeners();
        if (this.textarea?.parentNode) {
            this.textarea.parentNode.removeChild(this.textarea);
        }

        const transformerInstance = this.wrapper.localTransformer?._textTransformerInstance;

        try {
            if (save) {
                const newText = this.textarea.value;
                const trimmedNewText = newText ? newText.trim() : "";
                const trimmedOriginalText = this.originalText ? this.originalText.trim() : "";

                if (trimmedNewText === "" && trimmedOriginalText === "") {
                    transformerInstance?.destroy();
                    const nodeToDestroy = this.textNode;
                    const currentWrapper = TextStrategy.currentEditingWrapper === this.wrapper
                        ? this.wrapper
                        : null;
                    if (canvasState.isDrawing && canvasState.currentShape === nodeToDestroy) {
                        canvasState.isDrawing = false;
                        canvasState.currentShape = null;
                        canvasState.startPosition = null;
                    }
                    nodeToDestroy.destroy();
                    this.layer.batchDraw();
                    this.wrapper.isEditing = false;
                    this.wrapper.activeTextarea = null;
                    this.wrapper.updateTextareaPosition = null;
                    this.wrapper.exitEditMode = null;
                    if (currentWrapper === this.wrapper) {
                        TextStrategy.currentEditingWrapper = null;
                    }
                    canvasState.stage?.fire("ui:refresh-font-toolbar");
                    return;
                }

                const finalText = trimmedNewText === "" ? this.originalText : newText;
                if (finalText !== this.originalText) {
                    canvasState.execute(new UpdateTextCommand(this.textNode, this.originalText, finalText));
                } else {
                    this.textNode.text(finalText);
                    syncKonvaTextHeightToContent(this.textNode);
                }
            } else {
                this.textNode.text(this.originalText);
                syncKonvaTextHeightToContent(this.textNode);
            }
        } finally {
            this.textNode.show();
            this.hideTransformer();
            this.wrapper.isEditing = false;
            this.wrapper.activeTextarea = null;
            this.wrapper.updateTextareaPosition = null;
            this.wrapper.exitEditMode = null;
            this.layer.batchDraw();

            if (TextStrategy.currentEditingWrapper === this.wrapper) {
                TextStrategy.currentEditingWrapper = null;
            }

            if (canvasState.transformer && this.textNode.getLayer()) {
                canvasState.transformer.nodes([this.textNode]);
                canvasState.layer.batchDraw();
            }

            if (save && canvasState.isDrawing && canvasState.currentShape === this.textNode) {
                const pendingShape = canvasState.currentShape;
                canvasState.isDrawing = false;
                canvasState.currentShape = null;
                canvasState.startPosition = null;
                canvasState.execute(new AddShapeCommand(pendingShape));
            }
            canvasState.stage?.fire("ui:refresh-font-toolbar");
        }
    }
}

export default TextOverlayManager;