import AbstractShapeStrategy from "./AbstractShapeStrategy.js";
import Konva from "konva";
import canvasState from "../../Canvas/CanvasState.js";
import ToolType from "../../Tool/ToolType.js";

class TextStrategy extends AbstractShapeStrategy {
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
        });

        // Transformer local pour le texte (ancres middle-left / middle-right pour largeur, rotation possible via le bounding box)
        // Caché par défaut, affiché au double-clic ou pendant l'édition quand aucun outil SELECT n'est actif
        const tr = new Konva.Transformer({
            node: text,
            enabledAnchors: ['middle-left', 'middle-right'],
            boundBoxFunc: function (oldBox, newBox) {
                newBox.width = Math.max(30, newBox.width);
                return newBox;
            },
            rotateEnabled: true,
            visible: false,
        });
        layer.add(tr);
        
        // Stocker la référence au transformer local dans le texte pour y accéder depuis EventManager
        text._localTransformer = tr;
        
        // Le texte sera déplaçable via le transformer (le bounding box du transformer permet le déplacement)
        // On désactive le dragging direct pour éviter les conflits avec le transformer
        text.draggable(false);

        // comportement de transform pour le transformer local (redimensionnement largeur)
        text.on('transform', function () {
            // Seulement si le transform vient du transformer local
            if (tr.visible() && canvasState.activeActionTool !== ToolType.SELECT) {
                this.setAttrs({
                    width: this.width() * this.scaleX(),
                    scaleX: 1,
                });
                layer.batchDraw();
            }
        });

        // Fonction pour afficher le transformer local (seulement si pas d'outil SELECT actif)
        const showLocalTransformer = () => {
            if (canvasState.activeActionTool !== ToolType.SELECT) {
                // Cacher le transformer global si actif
                if (canvasState.transformer) {
                    canvasState.transformer.nodes([]);
                }
                tr.show();
                tr.forceUpdate();
                // Activer le dragging pour permettre le déplacement via le bounding box
                text.draggable(true);
                layer.batchDraw();
            }
        };

        // Fonction pour cacher le transformer local
        const hideLocalTransformer = () => {
            tr.hide();
            // Désactiver le dragging quand le transformer n'est pas visible
            text.draggable(false);
            layer.batchDraw();
        };

        const openEditor = () => {
            // Si l'outil SELECT est actif, ne pas ouvrir l'éditeur
            if (canvasState.activeActionTool === ToolType.SELECT) {
                return;
            }
            
            // Afficher le transformer avant d'ouvrir l'éditeur
            showLocalTransformer();
            
            // Cacher seulement le texte pendant l'édition, garder le transformer visible
            text.hide();

            const textPosition = text.absolutePosition();
            const stageBox = stage.container().getBoundingClientRect();

            const areaPosition = {
                x: stageBox.left + textPosition.x,
                y: stageBox.top + textPosition.y,
            };

            const textarea = document.createElement('textarea');
            document.body.appendChild(textarea);

            textarea.value = text.text();
            textarea.style.position = 'absolute';
            textarea.style.top = areaPosition.y + 'px';
            textarea.style.left = areaPosition.x + 'px';
            textarea.style.width = Math.max(30, text.width() - text.padding() * 2) + 'px';
            textarea.style.height = Math.max(24, text.height() - text.padding() * 2) + 5 + 'px';
            textarea.style.fontSize = text.fontSize() + 'px';
            textarea.style.lineHeight = text.lineHeight();
            textarea.style.fontFamily = text.fontFamily();
            textarea.style.border = 'none';
            textarea.style.padding = '0px';
            textarea.style.margin = '0px';
            textarea.style.overflow = 'hidden';
            textarea.style.background = 'none';
            textarea.style.outline = 'none';
            textarea.style.resize = 'none';
            textarea.style.textAlign = text.align();
            textarea.style.color = text.fill();
            textarea.style.transformOrigin = 'left top';
            textarea.style.zIndex = '9999'; // S'assurer que le textarea est au-dessus du transformer

            const rotation = text.rotation();
            let transform = '';
            if (rotation) {
                transform += 'rotateZ(' + rotation + 'deg)';
            }
            transform += 'translateY(-' + 2 + 'px)';
            textarea.style.transform = transform;

            // ajuster la hauteur au contenu
            textarea.style.height = 'auto';
            textarea.style.height = (textarea.scrollHeight + 3) + 'px';

            textarea.focus();
            textarea.select();

            // Flag pour ignorer le premier clic (qui pourrait être le clic de création)
            let isEditorJustOpened = true;
            
            function removeTextarea(save = true) {
                if (save) {
                    text.text(textarea.value);
                }
                if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
                window.removeEventListener('click', handleOutsideClick);
                window.removeEventListener('touchstart', handleOutsideClick);

                // Si le texte est vide après l'édition, le supprimer automatiquement
                if (save && (!text.text() || text.text().trim() === '')) {
                    tr.destroy();
                    text.destroy();
                    layer.batchDraw();
                    return;
                }

                text.show();
                // Cacher le transformer local après l'édition
                hideLocalTransformer();
            }

            function setTextareaWidth(newWidth = 0) {
                if (!newWidth) {
                    newWidth = (text.placeholder ? text.placeholder.length : 0) * text.fontSize();
                }
                textarea.style.width = Math.max(30, newWidth) + 'px';
            }

            textarea.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    text.text(textarea.value);
                    removeTextarea(true);
                }
                if (e.key === 'Escape') {
                    removeTextarea(false);
                }
            });

            textarea.addEventListener('keydown', function () {
                const scale = text.getAbsoluteScale().x;
                setTextareaWidth(text.width() * scale);
                textarea.style.height = 'auto';
                textarea.style.height = (textarea.scrollHeight + text.fontSize()) + 'px';
            });

            function handleOutsideClick(e) {
                // Ignorer le premier clic après l'ouverture de l'éditeur (qui pourrait être le clic de création)
                if (isEditorJustOpened) {
                    isEditorJustOpened = false;
                    return;
                }
                
                // Ne pas fermer l'éditeur si on clique sur le textarea
                // Les clics sur le transformer Konva ne déclenchent pas cet événement (ils sont dans le canvas)
                if (e.target !== textarea) {
                    text.text(textarea.value);
                    removeTextarea(true);
                }
            }

            // Ajouter un délai pour éviter que le clic de création ne ferme immédiatement l'éditeur
            setTimeout(() => {
                // Réinitialiser le flag après un court délai pour permettre l'édition
                setTimeout(() => {
                    isEditorJustOpened = false;
                }, 200);
                
                window.addEventListener('click', handleOutsideClick);
                window.addEventListener('touchstart', handleOutsideClick);
            }, 100);
        };

        // Double-clic : afficher le transformer local et ouvrir l'éditeur
        text.on('dblclick dbltap', () => {
            // Si l'outil SELECT est actif, le désélectionner d'abord
            if (canvasState.activeActionTool === ToolType.SELECT) {
                // Désélectionner l'outil SELECT
                canvasState.activeActionTool = null;
                
                // Cacher le transformer global et désélectionner le bouton SELECT dans la toolbar
                if (canvasState.transformer) {
                    canvasState.transformer.nodes([]);
                }
                
                // Désélectionner visuellement le bouton SELECT dans la toolbar
                document.querySelectorAll('.tool-action-btn').forEach(button => {
                    if (button.dataset.actionName === ToolType.SELECT) {
                        button.classList.remove('active');
                    }
                });
            }
            
            // Afficher le transformer local et ouvrir l'éditeur
            showLocalTransformer();
            openEditor();
        });

        // Ouvrir l'éditeur immédiatement après création (comportement souhaité lors de création)
        setTimeout(() => {
            if (canvasState.activeActionTool !== ToolType.SELECT) {
                showLocalTransformer();
                openEditor();
            }
        }, 0);

        // gestion des listeners de dragging : seulement avec l'outil SELECT
        text.on("mousedown", () => {
            if (canvasState.activeActionTool === ToolType.SELECT) {
                // Cacher le transformer local si visible
                hideLocalTransformer();
                text.draggable(true);
            }
        });
        text.on("mouseup", () => text.draggable(false));

        return text;
    }

    update(shape, startPos, currPos) {
        const width = Math.abs(currPos.x - startPos.x);
        if (width > 10) shape.width(width);
    }
}

export default TextStrategy;