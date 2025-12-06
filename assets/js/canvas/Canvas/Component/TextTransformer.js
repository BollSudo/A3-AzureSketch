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
        const handleTransformStart = () => {
            this.isTransforming = true;
            this.originalFontSize = this.textNode.fontSize();
            this.originalWidth = this.textNode.width();
            this.originalHeight = this.textNode.height();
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
                if (['middle-left', 'middle-right'].includes(activeAnchor)) {
                    this.resizeType = 'width-only';
                } else if (['top-left', 'top-right', 'bottom-left', 'bottom-right'].includes(activeAnchor)) {
                    this.resizeType = 'proportional';
                } else if (['top-center', 'bottom-center'].includes(activeAnchor)) {
                    // Vertical-only stretching - maintain aspect ratio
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
                
                if (isLocalTransformer) this.transformer.forceUpdate();
                if (isGlobalTransformer) canvasState.transformer.forceUpdate();
                
                this.originalFontSize = newFontSize;
                this.originalWidth = newWidth;
                this.originalHeight = actualHeight;
            } else if (this.resizeType === 'width-only' && Math.abs(scaleX - 1) > 0.01) {
                this.textNode.width(newWidth);
                this.resetScale();
                
                const newHeight = this.textNode.height();
                this.setCenterOffset(newWidth, newHeight);
                this.adjustPositionForOffsetChange(prevRect);
                
                if (isLocalTransformer) this.transformer.forceUpdate();
                if (isGlobalTransformer) canvasState.transformer.forceUpdate();
                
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
        };

        const handleTransformEnd = () => {
            this.isTransforming = false;
            this.resizeType = null;
            this.resetScale();
            if (this.transformer.visible()) {
                this.transformer.forceUpdate();
            }
            this.layer.batchDraw();
        };

        this.transformer.on('transformstart', handleTransformStart);
        this.textNode.on('transform', handleTransform);
        this.transformer.on('transformend', handleTransformEnd);
        
        // Handle global transformer events for multi-selection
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
        if (canvasState.transformer && this._globalTransformStart && this._globalTransformEnd) {
            canvasState.transformer.off('transformstart', this._globalTransformStart);
            canvasState.transformer.off('transformend', this._globalTransformEnd);
        }
        this.transformer.destroy();
    }
}

export default TextTransformer;