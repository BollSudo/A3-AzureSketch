import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";
import canvasState from "../../Canvas/CanvasState.js";
import ToolType from "../../Tool/ToolType.js";
import TextTransformer from "../../Canvas/Component/TextTransformer.js";
import TextOverlayManager from "../../Canvas/Component/TextOverlayManager.js";
import { syncKonvaTextHeightToContent } from "../utils/konvaTextLayout.js";
import { v4 as uuidv4 } from 'uuid';

const TEXT_CONSTANTS = {
    MIN_WIDTH: 30,
    MIN_HEIGHT: 24,
    DEFAULT_FONT_SIZE: 24,
    DEFAULT_WIDTH: 200,
    DEFAULT_LINE_HEIGHT: 1.2,
    DEFAULT_FONT_FAMILY: 'Arial',
    DEFAULT_ALIGN: 'left',
    /** Inset so glyphs are not flush against the box edge (Konva padding is uniform). */
    DEFAULT_PADDING: 4,
    OVERLAY_Z_INDEX: 9999,
};

// Text node wrapper (prevents property pollution)
const nodeWrapperMap = new WeakMap();
function getTextNodeWrapper(textNode) {
    if (!nodeWrapperMap.has(textNode)) {
        nodeWrapperMap.set(textNode, {
            id: uuidv4(),
            isInitialized: false,
            isEditing: false,
            localTransformer: null,
            activeTextarea: null,
            updateTextareaPosition: null,
            exitEditMode: null,
            enterEditMode: null,
            showLocalTransformer: null,
            hideLocalTransformer: null,
        });
    }
    return nodeWrapperMap.get(textNode);
}
function hasTextNodeWrapper(textNode) {
    return nodeWrapperMap.has(textNode);
}

function getTextMetrics(textNode) {
    const stage = textNode.getStage();
    if (!stage) throw new Error("Canvas stage is not initialized");

    const content = stage.getContent?.() || stage.content;
    if (!content) throw new Error("Stage content is not available");

    // Match Konva pointer math (_getContentPosition + scale), not container().getBoundingClientRect().
    const contentBox = content.getBoundingClientRect();
    const scaleX = contentBox.width / content.clientWidth || 1;
    const scaleY = contentBox.height / content.clientHeight || 1;

    const rect = textNode.getClientRect({ skipStroke: true });
    const absScale = textNode.getAbsoluteScale();
    const padding = textNode.padding() || 0;
    const padX = padding * scaleX * absScale.x;
    const padY = padding * scaleY * absScale.y;

    const screenTopLeft = {
        x: contentBox.left + rect.x * scaleX + padX + window.scrollX,
        y: contentBox.top + rect.y * scaleY + padY + window.scrollY,
    };

    return {
        screenTopLeft,
        textareaWidth: Math.max(TEXT_CONSTANTS.MIN_WIDTH, rect.width * scaleX - 2 * padX),
        textareaHeight: Math.max(TEXT_CONSTANTS.MIN_HEIGHT, rect.height * scaleY - 2 * padY),
        screenFontSize: textNode.fontSize() * absScale.x * scaleX,
    };
}
class TextStrategy extends AbstractShapeStrategy {
    static attachToTextNode(textNode, openEditorImmediately = false) {
        TextStrategy.ensureTextNodeInitialization(textNode);

        if (openEditorImmediately) {
            requestAnimationFrame(() => {
                const wrapper = getTextNodeWrapper(textNode);
                wrapper.enterEditMode?.();
            });
        }
    }

    static ensureTextNodeInitialization(textNode) {
        const wrapper = getTextNodeWrapper(textNode);
        wrapper.textNode = textNode;
        if (wrapper.isInitialized) return;

        if (textNode.padding() === 0) {
            textNode.padding(TEXT_CONSTANTS.DEFAULT_PADDING);
            syncKonvaTextHeightToContent(textNode);
        }

        const layer = canvasState.layer;
        const textTransformer = new TextTransformer(textNode, layer);
        const transformerInstance = textTransformer?._textTransformerInstance;

        const showLocalTransformer = (force = false) => transformerInstance?.show(force);
        const hideLocalTransformer = () => transformerInstance?.hide();

        wrapper.localTransformer = textTransformer;
        wrapper.showLocalTransformer = showLocalTransformer;
        wrapper.hideLocalTransformer = hideLocalTransformer;
        wrapper.isEditing = false;
        wrapper.activeTextarea = null;
        wrapper.updateTextareaPosition = null;
        wrapper.exitEditMode = null;

        const enterEditMode = TextStrategy.createEnterEditMode(
            textNode,
            wrapper,
            showLocalTransformer,
            hideLocalTransformer
        );

        wrapper.enterEditMode = enterEditMode;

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

        wrapper.isInitialized = true;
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

    static createEnterEditMode(textNode, wrapper, showLocalTransformer, hideLocalTransformer) {
        return () => {
            if (wrapper.isEditing) return;

            if (TextStrategy.currentEditingWrapper && TextStrategy.currentEditingWrapper !== wrapper) {
                TextStrategy.currentEditingWrapper.exitEditMode?.(true);
            }

            wrapper.isEditing = true;
            TextStrategy.currentEditingWrapper = wrapper;

            const overlay = new TextOverlayManager({
                textNode,
                wrapper,
                layer: canvasState.layer,
                showTransformer: showLocalTransformer,
                hideTransformer: hideLocalTransformer,
            }).create();

            wrapper.updateTextareaPosition = overlay.updatePosition;
            wrapper.exitEditMode = overlay.exitEditMode;
        };
    }

    create(position, options = {}) {
        const layer = canvasState.layer;

        const { id, name, fill: defaultFill } = this.commonOptions;
        const { text: textOverride, ...shapeOptions } = options;
        const initialText = String(textOverride ?? 'Text').replace(/\n+$/, '');

        const text = new Konva.Text({
            id,
            name,
            x: position.x,
            y: position.y,
            text: initialText,
            fontFamily: shapeOptions.fontFamily || TEXT_CONSTANTS.DEFAULT_FONT_FAMILY,
            fill: shapeOptions.fill || defaultFill || 'black',
            strokeEnabled: false,
            stroke: shapeOptions.stroke ?? undefined,
            strokeWidth: 0,
            draggable: false,
            width: shapeOptions.width || TEXT_CONSTANTS.DEFAULT_WIDTH,
            padding: shapeOptions.padding ?? TEXT_CONSTANTS.DEFAULT_PADDING,
            lineHeight: shapeOptions.lineHeight || TEXT_CONSTANTS.DEFAULT_LINE_HEIGHT,
            align: shapeOptions.align || TEXT_CONSTANTS.DEFAULT_ALIGN,
            ...shapeOptions,
            fontSize:
                shapeOptions.fontSize ??
                canvasState.textFontSize ??
                TEXT_CONSTANTS.DEFAULT_FONT_SIZE,
        });

        syncKonvaTextHeightToContent(text);

        // Must be on the layer before transforms / editor open: otherwise getAbsoluteTransform
        // skips the stage and the local transformer + HTML overlay are misaligned until redraw.
        if (!text.getLayer()) {
            layer.add(text);
        }

        TextStrategy.attachToTextNode(text, true);
        layer.batchDraw();

        // Prevents mouse movement from resizing the text
        return text;
    }

    update(shape, startPos, currPos) {
        // Text has fixed size - ignore mouse movement updates
        return;
    }
    static reattachToTextNode(textNode) {
        TextStrategy.attachToTextNode(textNode, false);
    }
}

export default TextStrategy;
export { getTextNodeWrapper, hasTextNodeWrapper, getTextMetrics, TEXT_CONSTANTS };

TextStrategy.currentEditingWrapper = null;