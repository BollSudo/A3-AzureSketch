import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";
import canvasState from "../../Canvas/CanvasState.js";
import ToolType from "../../Tool/ToolType.js";
import TextTransformer from "../../Canvas/Component/TextTransformer.js";
import { createTextOverlay } from "./Text/TextOverlay.js";

class TextStrategy extends AbstractShapeStrategy {
    /**
     * Attach transformer and event handlers to a text node
     * @param {Konva.Text} textNode - The text node to attach functionality to
     * @param {boolean} openEditorImmediately - Whether to open the editor immediately (for new text)
     */
    static attachToTextNode(textNode, openEditorImmediately = false) {
        TextStrategy.ensureTextNodeInitialization(textNode);

        if (openEditorImmediately) {
            setTimeout(() => {
                if (canvasState.activeActionTool !== ToolType.SELECT) {
                    textNode._enterEditMode?.();
                }
            }, 0);
        }
    }

    static ensureTextNodeInitialization(textNode) {
        if (textNode._textInitialized) {
            return;
        }

        const layer = canvasState.layer;
        const textTransformer = new TextTransformer(textNode, layer);
        const transformerInstance = textTransformer?._textTransformerInstance;

        const showLocalTransformer = (force = false) => transformerInstance?.show(force);
        const hideLocalTransformer = () => transformerInstance?.hide();

        textNode._localTransformer = textTransformer;
        textNode.draggable(false);
        textNode.isEditing = false;
        textNode._activeTextarea = null;
        textNode.updateTextareaPosition = null;
        textNode.exitEditMode = null;
        textNode._showLocalTransformer = showLocalTransformer;
        textNode._hideLocalTransformer = hideLocalTransformer;

        const enterEditMode = TextStrategy.createEnterEditMode(
            textNode,
            showLocalTransformer,
            hideLocalTransformer
        );

        textNode._enterEditMode = enterEditMode;

        textNode.off('dblclick dbltap');
        textNode.on('dblclick dbltap', () => {
            TextStrategy.deactivateSelectTool();
            enterEditMode();
        });

        textNode.off('mousedown mouseup');
        textNode.on('mousedown', () => {
            if (canvasState.activeActionTool === ToolType.SELECT) {
                hideLocalTransformer();
                textNode.draggable(true);
            }
        });
        textNode.on('mouseup', () => textNode.draggable(false));

        textNode._textInitialized = true;
    }

    static deactivateSelectTool() {
        if (canvasState.activeActionTool !== ToolType.SELECT) {
            return;
        }

        canvasState.activeActionTool = null;

        if (canvasState.transformer) {
            canvasState.transformer.nodes([]);
        }

        document
            .querySelectorAll('.tool-action-btn')
            .forEach((button) => {
                if (button.dataset.actionName === ToolType.SELECT) {
                    button.classList.remove('active');
                }
            });
    }

    /**
     * Create the enterEditMode function for a text node
     * @param {Konva.Text} textNode - The text node
     * @param {Function} showLocalTransformer - Function to show the transformer
     * @param {Function} hideLocalTransformer - Function to hide the transformer
     * @returns {Function} The enterEditMode function
     */
    static createEnterEditMode(textNode, showLocalTransformer, hideLocalTransformer) {
        const layer = canvasState.layer;

        return () => {
            if (canvasState.activeActionTool === ToolType.SELECT) {
                return;
            }

            if (textNode.isEditing) {
                return;
            }

            textNode.isEditing = true;

            const overlay = createTextOverlay({
                textNode,
                layer,
                showTransformer: showLocalTransformer,
                hideTransformer: hideLocalTransformer,
            });

            textNode.updateTextareaPosition = overlay.updatePosition;
            textNode.exitEditMode = overlay.exitEditMode;
        };
    }

    create(position, options = {}) {
        const stage = canvasState.stage;
        const layer = canvasState.layer;
        const defaultFontSize = options.fontSize || 24;

        const text = new Konva.Text({
            x: position.x,
            y: position.y,
            text: options.text || '',
            fontSize: defaultFontSize,
            fontFamily: options.fontFamily || 'Arial',
            fill: options.fill || this.commonOptions.fill || 'black',
            draggable: false,
            name: this.commonOptions.name || 'shape',
            width: options.width || 200,
            padding: options.padding || 0,
            lineHeight: options.lineHeight || 1.2,
            align: options.align || 'left',
        });

        const setRotationOffset = () => {
            const width = text.width();
            const height = text.height();
            
            const currentAbsolutePos = text.getAbsolutePosition();
            
            text.offsetX(width / 2);
            text.offsetY(height / 2);
            
            text.position({
                x: currentAbsolutePos.x,
                y: currentAbsolutePos.y
            });
        };
        
        setTimeout(() => {
            if (text.getLayer()) {
                setRotationOffset();
                if (text._localTransformer) {
                    text._localTransformer.forceUpdate();
                }
                layer.batchDraw();
            }
        }, 0);

        // Attach transformer and event handlers
        TextStrategy.attachToTextNode(text, true); // true = open editor immediately for new text

        // Text has fixed size on creation - finish drawing immediately
        // This prevents mouse movement from resizing the text
        canvasState.isDrawing = false;

        return text;
    }

    update(shape, startPos, currPos) {
        // Text has fixed size on creation - don't update based on mouse movement
        // This method is called but we ignore it for text
        return;
    }

    /**
     * Reattach transformer and event handlers to an existing text node
     * This is used when loading drawings from JSON, as transformers and event handlers
     * are not serialized with Konva nodes
     * @param {Konva.Text} textNode - The text node to reattach functionality to
     */
    static reattachToTextNode(textNode) {
        // Just call attachToTextNode - it handles everything
        TextStrategy.attachToTextNode(textNode, false); // false = don't open editor immediately for loaded text
    }
}

export default TextStrategy;
