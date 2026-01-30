import canvasState from "../../Canvas/CanvasState.js";
import TextStrategy, { getTextMetrics, TEXT_CONSTANTS } from "../../Shape/Strategy/TextStrategy.js";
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
        const previousStyle = window.getComputedStyle(this.textarea);
        const previousHeightPx = parseFloat(previousStyle.height) || TEXT_CONSTANTS.MIN_HEIGHT;
        this.textarea.style.height = "auto";
        const computedStyle = window.getComputedStyle(this.textarea);
        const explicitLineHeight = parseFloat(computedStyle.lineHeight);
        const baseFontSize = parseFloat(computedStyle.fontSize) || 16;
        const lineHeightFactor = parseFloat(computedStyle.lineHeight) || 1.2;
        const lineHeightPx = explicitLineHeight > 0 ? explicitLineHeight : baseFontSize * lineHeightFactor;

        const minHeightPx = parseFloat(this.textarea.style.minHeight) || TEXT_CONSTANTS.MIN_HEIGHT;
        const currentHeightPx = previousHeightPx;
        const rawHeightPx = this.textarea.scrollHeight;
        const lines = Math.max(1, Math.round(rawHeightPx / lineHeightPx));
        const requiredHeightPx = lines * lineHeightPx + 3;
        const nextHeightPx = Math.max(minHeightPx, requiredHeightPx);
        const targetHeightPx = Math.abs(nextHeightPx - currentHeightPx) > 1 ? nextHeightPx : currentHeightPx;

        this.textarea.style.height = `${targetHeightPx}px`;

        if (this.stage && typeof this.textNode.height === "function") {
            const scaleY = this.stage.scaleY ? this.stage.scaleY() || 1 : 1;
            const konvaHeight = targetHeightPx / scaleY;
            const currentKonvaHeight = this.textNode.height();

            if (Math.abs(konvaHeight - currentKonvaHeight) > 0.5) {
                this.textNode.height(Math.max(TEXT_CONSTANTS.MIN_HEIGHT, konvaHeight));
                this.layer.batchDraw();
            }
        }
    }

    handleInput = () => {
        this.textNode.text(this.textarea.value);
        this.adjustHeight();
        this.updatePosition();
        this.layer.batchDraw();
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
                    return;
                }

                const finalText = trimmedNewText === "" ? this.originalText : newText;
                if (finalText !== this.originalText) {
                    canvasState.execute(new UpdateTextCommand(this.textNode, this.originalText, finalText));
                } else {
                    this.textNode.text(finalText);
                }
            } else {
                this.textNode.text(this.originalText);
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
        }
    }
}

export default TextOverlayManager;