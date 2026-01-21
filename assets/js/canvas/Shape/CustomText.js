import Konva from "konva";

const MIN_WIDTH = 30;
const MIN_HEIGHT = 24;
const DEFAULT_FONT_SIZE = 24;
const DEFAULT_WIDTH = 200;
const DEFAULT_HEIGHT = 100;
const DEFAULT_LINE_HEIGHT = 1.2;
const DEFAULT_FONT_FAMILY = 'Arial';
const DEFAULT_ALIGN = 'center';
const DEFAULT_PADDING = 5;
const OVERLAY_Z_INDEX = 9999;
const STROKE_WIDTH = 0;
const STROKE_COLOR = '#fdfdfd';

class CustomText extends Konva.Group {

    static getParentNode(childNode) {
        if (childNode.hasName("text") || childNode.hasName('background')) {
            while (childNode && !childNode.hasName('shape')) {
                childNode = childNode.getParent();
            }
            return childNode;
        } else {
            return undefined;
        }
    }

    constructor(config) {
        super(config);
        this.className = 'CustomText';
        this.isNew = true;

        if (!config.children) {
            this._build(config);
        }

        this._attachEvents();
    }

    _build(config) {
        const finalWidth = Math.max(config.width || DEFAULT_WIDTH, MIN_WIDTH);
        const finalHeight = Math.max(config.height || DEFAULT_HEIGHT, MIN_HEIGHT);

        this.width(finalWidth);
        this.height(finalHeight);

        this.add(new Konva.Rect({
            name: 'background',
            width: finalWidth,
            height: finalHeight,
            stroke: STROKE_COLOR,
            strokeWidth: STROKE_WIDTH,
            fill: 'transparent'
        }));

        this.add(new Konva.Text({
            name: 'text',
            text: config.text || 'text',
            fontSize: config.fontSize || DEFAULT_FONT_SIZE,
            fontFamily: config.fontFamily || DEFAULT_FONT_FAMILY,
            fill: config.fill || '#000',
            width: finalWidth,
            height: finalHeight,
            padding: DEFAULT_PADDING,
            align: DEFAULT_ALIGN,
            verticalAlign: 'middle',
            lineHeight: DEFAULT_LINE_HEIGHT
        }));
    }

    _attachEvents() {
        this.on('dblclick dbltap', this._enterEditMode.bind(this));

        this.on('widthChange heightChange', () => {
            if (this.width() < MIN_WIDTH) this.width(MIN_WIDTH);
            if (this.height() < MIN_HEIGHT) this.height(MIN_HEIGHT);

            const background = this.findOne('.background');
            const text = this.findOne('.text');

            if (background) {
                background.width(this.width());
                background.height(this.height());
            }
            if (text) {
                text.width(this.width());
                text.height(this.height());
            }
        });
    }

    enterEditModeAfterCreation() {
        setTimeout(() => this._enterEditMode(), 0);
    }

    strokeScaleEnabled(value) {
        this.getChildren(child => {
            if (typeof child.strokeScaleEnabled === 'function') {
                child.strokeScaleEnabled(value);
            }
        });
        return this;
    }

    stroke() {
        this.getChildren(child => {
            if (typeof child.stroke === 'function') {
                child.stroke();
            }
        });
        return this;
    }

    strokeWidth() {
        this.getChildren(child => {
            if (typeof child.strokeWidth === 'function') {
                child.strokeWidth();
            }
        });
        return this;
    }

    shadowColor() {
        this.getChildren(child => {
            if (typeof child.shadowColor === 'function') {
                child.shadowColor();
            }
        });
        return this;
    }

    shadowBlur() {
        this.getChildren(child => {
            if (typeof child.shadowBlur === 'function') {
                child.shadowBlur();
            }
        });
        return this;
    }

    _enterEditMode() {
        if (this.isEditing) return;
        this.isEditing = true;

        const textNode = this.findOne('.text');
        const background = this.findOne('.background');
        const stage = this.getStage();
        const layer = this.getLayer();

        textNode.hide();
        background.hide();
        layer.batchDraw();

        const textPosition = textNode.getAbsolutePosition();
        const totalScale = textNode.getAbsoluteScale().x;
        const stageBox = stage.container().getBoundingClientRect();

        const areaPosition = {
            x: stageBox.left + textPosition.x + window.scrollX,
            y: stageBox.top + textPosition.y + window.scrollY
        };

        const textarea = document.createElement('textarea');
        document.body.appendChild(textarea);

        textarea.value = textNode.text() === 'text' ? '' : textNode.text();
        textarea.style.position = 'absolute';
        textarea.style.top = areaPosition.y + 'px';
        textarea.style.left = areaPosition.x + 'px';
        textarea.style.zIndex = OVERLAY_Z_INDEX.toString();
        textarea.style.boxSizing = 'border-box';
        textarea.style.width = textNode.width() + 'px';
        textarea.style.height = textNode.height() + 'px';
        textarea.style.padding = textNode.padding() + 'px';
        textarea.style.fontSize = textNode.fontSize() + 'px';
        textarea.style.lineHeight = textNode.lineHeight();
        textarea.style.fontFamily = textNode.fontFamily();
        textarea.style.textAlign = textNode.align();
        textarea.style.color = textNode.fill();
        textarea.style.border = 'none';
        textarea.style.margin = '0px';
        textarea.style.background = 'none';
        textarea.style.outline = 'none';
        textarea.style.resize = 'none';
        textarea.style.overflow = 'hidden';
        textarea.style.transformOrigin = 'left top';
        textarea.style.transform = `scale(${totalScale})`;
        textarea.focus();
        textarea.select();

        const exitEditMode = (save = true) => {
            if (textarea.parentNode) {
                textarea.parentNode.removeChild(textarea);
            }
            window.removeEventListener('click', handleOutsideClick);
            this.isEditing = false;

            if (save) {
                const newText = textarea.value;
                if (!newText || newText.trim() === '') {
                    this.destroy();
                } else {
                    textNode.text(newText);
                    this.setAttr('text', newText);
                }
            }

            textNode.show();
            background.show();
            layer.batchDraw();
        }

        const handleOutsideClick = (e) => {
            if (e.target !== textarea) {
                exitEditMode(true);
            }
        };

        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                exitEditMode(true);
            } else if (e.key === 'Escape') {
                exitEditMode(false);
            }
        });

        setTimeout(() => {
            window.addEventListener('click', handleOutsideClick);
        });
    }

    toObject() {
        // saves attrs but NOT children
        return Konva.Node.prototype.toObject.call(this);
    }
}

export default CustomText;