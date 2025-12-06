import Konva from "konva";
import AbstractComponent from "./AbstractComponent";
import canvasState from "../CanvasState.js";
import ToolType from "../../Tool/ToolType.js";
import { getTextNodeWrapper } from "../../Shape/Strategy/TextStrategy.js";

const TEXT_CONSTANTS = { MIN_WIDTH: 30 };

class TextTransformer extends AbstractComponent {
    constructor(textNode, layer) {
        super();
        
        this.textNode = textNode;
        this.layer = layer;
        
        this.originalFontSize = textNode.fontSize();
        this.originalWidth = textNode.width();
        this.originalHeight = textNode.height();
        this.originalAspectRatio = this.originalWidth / this.originalHeight;
        this.isTransforming = false;
        this.resizeType = null;
        this.forceEnabled = false;

        const transformer = new Konva.Transformer({
            node: textNode,
            enabledAnchors: [
                'top-left', 'top-right', 'bottom-left', 'bottom-right',
                'middle-left', 'middle-right'
            ],
            rotateEnabled: false,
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

    setCenterOffset(width, height) {
        this.textNode.offsetX(width / 2);
        this.textNode.offsetY(height / 2);
    }

    adjustPositionForOffsetChange(prevRect) {
        const newRect = this.textNode.getClientRect();
        this.textNode.x(this.textNode.x() + prevRect.x - newRect.x);
        this.textNode.y(this.textNode.y() + prevRect.y - newRect.y);
    }

    attachTransformHandlers() {
        this.transformer.on('transformstart', () => {
            this.isTransforming = true;
            this.originalFontSize = this.textNode.fontSize();
            this.originalWidth = this.textNode.width();
            this.originalHeight = this.textNode.height();
            this.originalAspectRatio = this.originalWidth / this.originalHeight;
            this.resizeType = null;
        });

        this.textNode.on('transform', () => {
            if (!this.transformer.visible() ||
                (!this.forceEnabled && canvasState.activeActionTool === ToolType.SELECT) ||
                !this.isTransforming) {
                return;
            }

            const scaleX = this.textNode.scaleX();
            const scaleY = this.textNode.scaleY();
            const activeAnchor = this.transformer.getActiveAnchor();
            
            if (activeAnchor) {
                if (['middle-left', 'middle-right'].includes(activeAnchor)) {
                    this.resizeType = 'width-only';
                } else if ([
                    'top-left',
                    'top-right',
                    'bottom-left',
                    'bottom-right'
                ].includes(activeAnchor)) {
                    this.resizeType = 'proportional';
                }
            }
            
            const newWidth = this.originalWidth * scaleX;
            const prevRect = this.textNode.getClientRect();
            
            if (this.resizeType === 'proportional' && scaleX !== 1) {
                const scale = scaleX;
                const newFontSize = this.originalFontSize * scale;
                
                this.textNode.fontSize(newFontSize);
                this.textNode.width(newWidth);
                this.resetScale();
                
                const actualHeight = this.textNode.height();
                this.setCenterOffset(newWidth, actualHeight);
                this.adjustPositionForOffsetChange(prevRect);
                
                this.transformer.forceUpdate();
                
                this.originalFontSize = newFontSize;
                this.originalWidth = newWidth;
                this.originalHeight = actualHeight;
            } else if (this.resizeType === 'width-only' && Math.abs(scaleX - 1) > 0.01) {
                this.textNode.width(newWidth);
                this.resetScale();
                
                const newHeight = this.textNode.height();
                this.setCenterOffset(newWidth, newHeight);
                this.adjustPositionForOffsetChange(prevRect);
                
                this.transformer.forceUpdate();
                
                this.originalWidth = newWidth;
                this.originalHeight = newHeight;
            } else {
                this.resetScale();
            }

            const wrapper = getTextNodeWrapper(this.textNode);
            if (wrapper.isEditing && wrapper.activeTextarea && wrapper.updateTextareaPosition) {
                wrapper.updateTextareaPosition();
            }

            this.layer.batchDraw();
        });

        this.transformer.on('transformend', () => {
            this.isTransforming = false;
            this.resizeType = null;
            this.resetScale();
            this.transformer.forceUpdate();
            this.layer.batchDraw();
        });
    }

    show(force = false) {
        if (!force && canvasState.activeActionTool === ToolType.SELECT) {
            return;
        }

        this.forceEnabled = force;

        if (canvasState.transformer) {
            canvasState.transformer.nodes([]);
        }

        this.transformer.show();
        this.transformer.forceUpdate();
        this.textNode.draggable(true);
        this.layer.batchDraw();
    }

    hide() {
        this.transformer.hide();
        this.forceEnabled = false;
        this.textNode.draggable(false);
        this.layer.batchDraw();
    }

    destroy() {
        this.transformer.destroy();
    }
}

export default TextTransformer;