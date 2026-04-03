import Konva from "konva";
import AbstractComponent from "./AbstractComponent";
import canvasState from "../CanvasState.js";
import ToolType from "../../Tool/ToolType.js";
import { getTextNodeWrapper } from "../../Shape/Strategy/TextStrategy.js";
import { syncKonvaTextHeightToContent } from "../../Shape/utils/konvaTextLayout.js";

const TEXT_CONSTANTS = { MIN_WIDTH: 30, MIN_HEIGHT: 24 };

class TextTransformer extends AbstractComponent {
    constructor(textNode, layer) {
        super();

        this.textNode = textNode;
        this.layer = layer;

        this.textNode.offsetX(0);
        this.textNode.offsetY(0);

        this.baseFontSize = textNode.fontSize();
        this.baseWidth = textNode.width();
        this.baseHeight = textNode.height();
        this.isTransforming = false;
        this.resizeType = null;
        this.forceEnabled = false;

        const transformer = new Konva.Transformer({
            nodes: [textNode],
            enabledAnchors: [],
            rotateEnabled: false,
            flipEnabled: false,
            boundBoxFunc: (oldBox, newBox) => {
                newBox.width = Math.max(TEXT_CONSTANTS.MIN_WIDTH, newBox.width);
                return newBox;
            },
            visible: false,
        });

        layer.add(transformer);
        this.transformer = transformer;

        this.attachTransformHandlers();
        transformer._textTransformerInstance = this;

        return transformer;
    }

    resetScale() {
        this.textNode.scaleX(1);
        this.textNode.scaleY(1);
    }

    refreshBaseMetricsFromNode() {
        this.baseFontSize = this.textNode.fontSize();
        this.baseWidth = this.textNode.width();
        this.baseHeight = this.textNode.height();
        if (this.transformer?.visible()) {
            this.transformer.forceUpdate();
        }
    }

    syncAutoHeight() {
        syncKonvaTextHeightToContent(this.textNode);
    }

    adjustPositionAfterResize(prevRect) {
        const newRect = this.textNode.getClientRect();
        this.textNode.x(this.textNode.x() + prevRect.x - newRect.x);
        this.textNode.y(this.textNode.y() + prevRect.y - newRect.y);
    }

    attachTransformHandlers() {
        const handleTransformStart = () => {
            this.isTransforming = true;
            this.baseFontSize = this.textNode.fontSize();
            this.baseWidth = this.textNode.width();
            this.baseHeight = this.textNode.height();
            this.resizeType = null;
        };

        const handleTransform = () => {
            const isLocalTransformer = this.transformer.visible() &&
                (this.forceEnabled || canvasState.activeActionTool !== ToolType.SELECT);
            const isGlobalTransformer = !isLocalTransformer &&
                canvasState.transformer &&
                canvasState.transformer.nodes().includes(this.textNode);

            if (!isLocalTransformer && !isGlobalTransformer) {
                if (this.isTransforming) {
                    this.resetScale();
                }
                return;
            }

            if (!this.isTransforming) {
                handleTransformStart();
            }

            const scaleX = this.textNode.scaleX();
            const scaleY = this.textNode.scaleY();
            const activeTransformer = isLocalTransformer ? this.transformer : canvasState.transformer;
            const activeAnchor = activeTransformer?.getActiveAnchor();

            if (activeAnchor && !this.resizeType) {
                if (['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(activeAnchor)) {
                    this.resizeType = 'proportional';
                } else if (['middle-left', 'middle-right'].includes(activeAnchor)) {
                    this.resizeType = 'width-only';
                } else if (activeAnchor === 'bottom-center') {
                    this.resizeType = 'height-only';
                } else if (activeAnchor === 'top-center') {
                    this.resizeType = 'drag';
                }
            }
            const prevRect = this.textNode.getClientRect();
            const rawScaleX = this.textNode.scaleX();
            const rawScaleY = this.textNode.scaleY();
            const currentWidth = this.textNode.width();
            const currentHeight = this.textNode.height();
            const widthScale = this.baseWidth ? currentWidth / this.baseWidth : 1;
            const heightScale = this.baseHeight ? currentHeight / this.baseHeight : 1;
            let effectiveScaleX = rawScaleX;
            let effectiveScaleY = rawScaleY;

            if (!isLocalTransformer) {
                effectiveScaleX = widthScale;
                effectiveScaleY = heightScale;
            }

            const getScaledDimensions = () => ({
                width: this.baseWidth * Math.abs(effectiveScaleX),
                height: this.baseHeight * Math.abs(effectiveScaleY),
            });

            if (this.resizeType === 'drag') {
                this.resetScale();
                this.layer.batchDraw();
                return;
            }

            if (this.resizeType === 'proportional') {
                // Corner anchors: resize the text box only; font size stays fixed.
                if (isLocalTransformer) {
                    const { width, height } = getScaledDimensions();
                    this.textNode.width(width);
                    this.textNode.height(height);
                }
                this.resetScale();
                this.adjustPositionAfterResize(prevRect);
            } else if (this.resizeType === 'width-only') {
                if (isLocalTransformer) {
                    const { width } = getScaledDimensions();
                    this.textNode.width(width);
                }
                this.syncAutoHeight();
                this.adjustPositionAfterResize(prevRect);
                this.resetScale();
            } else if (this.resizeType === 'height-only') {
                if (isLocalTransformer) {
                    const { height } = getScaledDimensions();
                    this.textNode.height(height);
                }
                this.resetScale();
                this.adjustPositionAfterResize(prevRect);
            } else {
                this.resetScale();
            }

            const wrapper = getTextNodeWrapper(this.textNode);
            if (wrapper.isEditing && wrapper.activeTextarea && wrapper.updateTextareaPosition) {
                wrapper.updateTextareaPosition();
            }

            this.layer.batchDraw();
        };

        const handleTransformEnd = () => {
            const prevResize = this.resizeType;
            this.isTransforming = false;
            this.resizeType = null;
            this.resetScale();
            const h = this.textNode.height();
            if (prevResize === "width-only" || prevResize === "drag" || prevResize == null) {
                syncKonvaTextHeightToContent(this.textNode);
            } else {
                syncKonvaTextHeightToContent(this.textNode, { floor: h });
            }
            this.baseFontSize = this.textNode.fontSize();
            this.baseWidth = this.textNode.width();
            this.baseHeight = this.textNode.height();
            if (this.transformer.visible()) {
                this.transformer.forceUpdate();
            }
            this.layer.batchDraw();
        };

        this.transformer.on('transformstart', handleTransformStart);
        this.textNode.on('transform', handleTransform);
        this.transformer.on('transformend', handleTransformEnd);

        if (canvasState.transformer) {
            const globalTransformStart = () => {
                if (canvasState.transformer.nodes().includes(this.textNode) && !this.isTransforming) {
                    handleTransformStart();
                }
            };
            const globalTransformEnd = () => {
                if (canvasState.transformer.nodes().includes(this.textNode) && this.isTransforming) {
                    handleTransformEnd();
                }
            };
            canvasState.transformer.on('transformstart', globalTransformStart);
            canvasState.transformer.on('transformend', globalTransformEnd);
            this._globalTransformStart = globalTransformStart;
            this._globalTransformEnd = globalTransformEnd;
        }
    }

    show(force = false) {
        if (!force && canvasState.activeActionTool === ToolType.SELECT) {
            return;
        }

        this.forceEnabled = force;

        if (canvasState.transformer) {
            canvasState.transformer.nodes([]);
        }

        this.transformer.nodes([this.textNode]);
        this.transformer.enabledAnchors([]);
        this.transformer.show();
        this.transformer.forceUpdate();
        this.textNode.draggable(false);
        this.layer.batchDraw();
    }

    hide() {
        this.transformer.hide();
        this.forceEnabled = false;
        this.textNode.draggable(false);
        this.layer.batchDraw();
    }

    destroy() {
        if (canvasState.transformer && this._globalTransformStart && this._globalTransformEnd) {
            canvasState.transformer.off('transformstart', this._globalTransformStart);
            canvasState.transformer.off('transformend', this._globalTransformEnd);
        }
        this.transformer.destroy();
    }
}

export default TextTransformer;

