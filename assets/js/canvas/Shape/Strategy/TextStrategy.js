import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";
import canvasState from "../../Canvas/CanvasState.js";
import ToolType from "../../Tool/ToolType.js";
import TextTransformer from "../../Canvas/Component/TextTransformer.js";
import TextOverlayManager from "../../Canvas/Component/TextOverlayManager.js";
import { v4 as uuidv4 } from 'uuid';

const TEXT_CONSTANTS = {
    MIN_WIDTH: 30,
    MIN_HEIGHT: 24,
    DEFAULT_FONT_SIZE: 24,
    DEFAULT_WIDTH: 200,
    DEFAULT_LINE_HEIGHT: 1.2,
    DEFAULT_FONT_FAMILY: 'Arial',
    DEFAULT_ALIGN: 'left',
    DEFAULT_PADDING: 0,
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
    const stage = canvasState.stage;
    if (!stage) throw new Error("Canvas stage is not initialized");

    const stageBox = stage.container().getBoundingClientRect();
    const stageScale = stage.scaleX();
    const stagePos = stage.position();
    const nodeScaleX = textNode.scaleX() || 1;
    const nodeScaleY = textNode.scaleY() || 1;
    const width = textNode.width() * nodeScaleX;
    const height = textNode.height() * nodeScaleY;
    const rawOffsetX = textNode.offsetX() || 0;
    const rawOffsetY = textNode.offsetY() || 0;
    const offsetX = rawOffsetX * nodeScaleX;
    const offsetY = rawOffsetY * nodeScaleY;
    const position = textNode.position();
    const padding = textNode.padding() || 0;
    const topLeft = { x: position.x - offsetX, y: position.y - offsetY };
    const screenTopLeft = {
        x: stageBox.left + (topLeft.x * stageScale) + stagePos.x + (padding * stageScale),
        y: stageBox.top + (topLeft.y * stageScale) + stagePos.y + (padding * stageScale),
    };

    return {
        screenTopLeft,
        textareaWidth: Math.max(TEXT_CONSTANTS.MIN_WIDTH, (width - (padding * 2)) * stageScale),
        textareaHeight: Math.max(TEXT_CONSTANTS.MIN_HEIGHT, (height - (padding * 2)) * stageScale),
        screenFontSize: textNode.fontSize() * nodeScaleX * stageScale,
    };
}
class TextStrategy extends AbstractShapeStrategy {
    static attachToTextNode(textNode, openEditorImmediately = false) {
        TextStrategy.ensureTextNodeInitialization(textNode);

        if (openEditorImmediately) {
            requestAnimationFrame(() => {
                if (canvasState.activeActionTool !== ToolType.SELECT) {
                    const wrapper = getTextNodeWrapper(textNode);
                    wrapper.enterEditMode?.();
                }
            });
        }
    }

    static ensureTextNodeInitialization(textNode) {
        const wrapper = getTextNodeWrapper(textNode);
        if (wrapper.isInitialized) return;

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
            if (canvasState.activeActionTool === ToolType.SELECT || wrapper.isEditing) return;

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
        const defaultFontSize = options.fontSize || TEXT_CONSTANTS.DEFAULT_FONT_SIZE;

        const { id, name, fill: defaultFill } = this.commonOptions;

        const text = new Konva.Text({
            id,
            name,
            x: position.x,
            y: position.y,
            text: options.text || 'Text',
            fontSize: defaultFontSize,
            fontFamily: options.fontFamily || TEXT_CONSTANTS.DEFAULT_FONT_FAMILY,
            fill: options.fill || defaultFill || 'black',
            strokeEnabled: false,
            stroke: options.stroke ?? undefined,
            strokeWidth: 0,
            draggable: false,
            width: options.width || TEXT_CONSTANTS.DEFAULT_WIDTH,
            padding: options.padding ?? TEXT_CONSTANTS.DEFAULT_PADDING,
            lineHeight: options.lineHeight || TEXT_CONSTANTS.DEFAULT_LINE_HEIGHT,
            align: options.align || TEXT_CONSTANTS.DEFAULT_ALIGN,
            ...options,
        });

        if (typeof text.textHeight === 'function') {
            const padding = typeof text.padding === 'function' ? text.padding() : 0;
            const minHeight = TEXT_CONSTANTS.MIN_HEIGHT;
            const measuredHeight = text.textHeight() + padding * 2;
            text.height(Math.max(minHeight, measuredHeight));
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