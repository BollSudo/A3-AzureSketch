import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";
import canvasState from "../../Canvas/CanvasState.js";

class TextStrategy extends AbstractShapeStrategy {
    create(position, options = {}) {
        const text = new Konva.Text({
            x: position.x,
            y: position.y,
            text: options.text || '',
            fontSize: options.fontSize || 24,
            fontFamily: options.fontFamily || 'Arial',
            fill: options.fill || this.commonOptions.fill,
            draggable: true,
            name: this.commonOptions.name,
        });

        // --- Editing logic ---
        const openEditor = () => {
            const stage = text.getStage();
            const layer = text.getLayer();
            const textPosition = text.absolutePosition();

            // Create textarea
            const textarea = document.createElement('textarea');
            document.body.appendChild(textarea);

            textarea.value = text.text();
            textarea.style.position = 'absolute';
            textarea.style.top = `${stage.container().offsetTop + textPosition.y}px`;
            textarea.style.left = `${stage.container().offsetLeft + textPosition.x}px`;
            textarea.style.width = text.width() + 'px';
            textarea.style.fontSize = text.fontSize() + 'px';
            textarea.style.fontFamily = text.fontFamily();
            textarea.style.border = 'none';
            textarea.style.padding = '0';
            textarea.style.margin = '0';
            textarea.style.overflow = 'hidden';
            textarea.style.background = 'transparent';
            textarea.style.outline = 'none';
            textarea.style.resize = 'none';
            textarea.style.color = text.fill();
            textarea.style.lineHeight = text.lineHeight();
            textarea.style.whiteSpace = 'pre';
            textarea.focus();

            const removeEditor = () => {
                text.text(textarea.value || '');
                document.body.removeChild(textarea);
                layer.batchDraw();
            };

            // Real-time written text display: update Konva text while typing
            textarea.addEventListener('input', () => {
                text.text(textarea.value);
                layer.batchDraw();
            });

            textarea.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    removeEditor();
                } else if (e.key === 'Escape') {
                    document.body.removeChild(textarea);
                }
            });

            textarea.addEventListener('blur', removeEditor);
        };

        // Allow double-click to edit later
        // TODO Fix the double-display of the text during editing, if the text was resized with the selection tool - editing it displays it twice
        text.on('dblclick', openEditor);

        // Open editor immediately after creation
        setTimeout(openEditor, 0);

        return text;
    }

    update(shape, startPos, currPos) {
        // Resize box during drag (like with other shapes)
        // TODO Make this box visible momentarily (user cant see the size of the text zone while dragging)
        const width = Math.abs(currPos.x - startPos.x);
        if (width > 10) shape.width(width);
    }
}

export default TextStrategy;
