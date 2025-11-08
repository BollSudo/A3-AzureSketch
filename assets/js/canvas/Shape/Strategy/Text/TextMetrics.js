import canvasState from "../../../Canvas/CanvasState.js";

export function getTextMetrics(textNode) {
    const stage = canvasState.stage;
    if (!stage) {
        throw new Error("Canvas stage is not initialized");
    }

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
    const rotation = textNode.rotation();

    const topLeft = {
        x: position.x - offsetX,
        y: position.y - offsetY,
    };

    const screenTopLeft = {
        x: stageBox.left + (topLeft.x * stageScale) + stagePos.x + (padding * stageScale),
        y: stageBox.top + (topLeft.y * stageScale) + stagePos.y + (padding * stageScale),
    };

    const screenCenter = {
        x: stageBox.left + (position.x * stageScale) + stagePos.x,
        y: stageBox.top + (position.y * stageScale) + stagePos.y,
    };

    const textareaWidth = Math.max(30, (width - (padding * 2)) * stageScale);
    const textareaHeight = Math.max(24, (height - (padding * 2)) * stageScale);
    const screenFontSize = textNode.fontSize() * nodeScaleX * stageScale;

    const transformOrigin = {
        x: screenCenter.x - screenTopLeft.x,
        y: screenCenter.y - screenTopLeft.y,
    };

    return {
        stage,
        stageBox,
        stageScale,
        stagePos,
        nodeScaleX,
        nodeScaleY,
        width,
        height,
        padding,
        rotation,
        position,
        topLeft,
        screenTopLeft,
        screenCenter,
        textareaWidth,
        textareaHeight,
        screenFontSize,
        transformOrigin,
    };
}

