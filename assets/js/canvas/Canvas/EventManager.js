import canvasState from "./CanvasState.js";
import ShapeFactory from "../Shape/ShapeFactory.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import ContextMenuManager from '../ContextMenu/ContextMenuManager.js';
import Konva from 'konva';

// Classe responsable de la gestion des événements sur le canvas
class EventManager {
    constructor() {
        const stage = canvasState.stage;
        const layer = canvasState.layer;

        // Creation du transforeur pour l'outil SELECT
        const transformer = new Konva.Transformer(
            {
                ignoreStroke: true,
                anchorSize: 15,
            }
        );
        layer.add(transformer);
        canvasState.transformer = transformer;

        // Creation du rectangle de selection (outil SELECT)
        const selectionRectangle = new Konva.Rect({
            fill: 'rgba(0,0,255,0.5)',
            visible: false,
        });
        layer.add(selectionRectangle);
        canvasState.selectionRectangle = selectionRectangle;

        canvasState.contextMenu = new ContextMenuManager();

        let x1, y1, x2, y2;

        // Zoom
        stage.on('wheel', (e) => {
            e.evt.preventDefault();
            const oldScale = stage.scaleX();
            const pointer = stage.getPointerPosition();
            const scaleBy = 1.05;
            const zoom = e.evt.deltaY > 0 ? 1 / scaleBy : scaleBy;
            const newScale = oldScale * zoom;
            const mousePointTo = new Position(
                (pointer.x - stage.x()) / oldScale,
                (pointer.y - stage.y()) / oldScale
            )
            stage.scale({ x: newScale, y: newScale });
            canvasState.scale = newScale;

            const newPos = {
                x: pointer.x - mousePointTo.x * newScale,
                y: pointer.y - mousePointTo.y * newScale,
            };

            stage.position(newPos);
            stage.batchDraw();
        });

        // Gestion des evenements sur un mousedown
        stage.on('mousedown', (e) => {
            if (e.evt.button === 2) {
                return;
            }

            // Cas debut de creation de forme
            if (canvasState.activeShapeTool !== null) {
                canvasState.isDrawing = true;
                canvasState.startPosition = this.getTransformedPointer();
                const shapeFactory = new ShapeFactory();
                canvasState.currentShape = shapeFactory.createShape(canvasState.activeShapeTool, canvasState.startPosition, {});
                layer.add(canvasState.currentShape);
                return;
            }

            // Cas selection avec rectangle de selection
            if (canvasState.activeActionTool === ToolType.SELECT) {
                // On ne le cree pas si le mousedown etait sur une forme
                if (e.target !== stage) {
                    return;
                }
                x1 = this.getTransformedPointer().x;
                y1 = this.getTransformedPointer().y;
                x2 = this.getTransformedPointer().x;
                y2 = this.getTransformedPointer().y;

                selectionRectangle.setAttrs({
                    x: x1,
                    y: y1,
                    width: 0,
                    height: 0,
                    visible: true,
                });
            }
        });

        // Gestion des evenements sur un mousemove
        stage.on('mousemove', (e) => {
            // Cas creation de forme en cours...
            if (canvasState.isDrawing) {
                // Maj de la forme
                const currentPoistion = this.getTransformedPointer();
                const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
                if (!ShapeStrategyClass) return;
                const shapeStrategy = new ShapeStrategyClass();
                shapeStrategy.update(canvasState.currentShape, canvasState.startPosition, currentPoistion);
                transformer.moveToTop();
                layer.batchDraw();
                return;
            }

            // Cas selection avec rectangle de selection en cours...
            if (canvasState.activeActionTool === ToolType.SELECT && selectionRectangle.visible()) {
                x2 = this.getTransformedPointer().x;
                y2 = this.getTransformedPointer().y;

                selectionRectangle.setAttrs({
                    x: Math.min(x1, x2),
                    y: Math.min(y1, y2),
                    width: Math.abs(x2 - x1),
                    height: Math.abs(y2 - y1),
                });
            }
        });

        stage.on('mouseup', () => {
            if (canvasState.isDrawing) {
                // Ajout des listeners à la forme dessinée
                const shape = canvasState.currentShape;
                shape.on("mousedown", () => {
                    // Activer le dragging (deplacement) des formes si SELECT selectionné
                    if (canvasState.activeActionTool === ToolType.SELECT)
                        shape.draggable(true);
                })
                shape.on("mouseup", () => shape.draggable(false));
                canvasState.isDrawing = false;
                return;
            }

            // Gestion de la selection avec le rectangle selection, quand cela a abouti
            if (canvasState.activeActionTool === ToolType.SELECT && selectionRectangle.visible()) {
                // On cache le rectangle de selection
                setTimeout(() => {
                    selectionRectangle.visible(false);
                });

                const shapes = stage.find('.shape');
                const box = selectionRectangle.getClientRect();
                const selected = shapes.filter((shape) =>
                    Konva.Util.haveIntersection(box, shape.getClientRect())
                );
                transformer.nodes(selected);
            }
        });

        // Gestion des clics pour les outils
        stage.on('click', (e) => {
            // Outil DELETE
            if (canvasState.activeActionTool === ToolType.DELETE) {
                const target = e.target;
                // Ignorer les clics sur le stage ou le layer
                if (!target || target === stage || target === layer) return;
                // Détruire la forme cliquée
                target.destroy();
                layer.batchDraw();
                return;
            }

            // Outil SELECT
            if (canvasState.activeActionTool === ToolType.SELECT) {
                // Si on selectionne avec le rectangle, on ne fait rien (deja geré en haut)
                if (selectionRectangle.visible() && selectionRectangle.width() > 0 && selectionRectangle.height() > 0) {
                    return;
                }

                // Si click sur le stage (le fond), on annule la selection
                if (e.target === stage) {
                    transformer.nodes([]);
                    return;
                }

                // Si click sur un objet qui n'est pas une forme, on annule aussi
                if (!e.target.hasName('shape')) {
                    return;
                }

                // Check si shift ou ctrl etait enfoncé (memes comportements de selection que dans la plupart des logiciels)
                const metaPressed = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey;
                const isSelected = transformer.nodes().indexOf(e.target) >= 0;

                if (!metaPressed && !isSelected) {
                    // si aucun bouton etait enfoncé, et l'objet n'etait pas deja selectionné
                    // selectionner une seule forme
                    transformer.nodes([e.target]);
                } else if (metaPressed && isSelected) {
                    // si une touche a été pressée et que le nœud était sélectionné
                    // on doit le retirer de la sélection :
                    const nodes = transformer.nodes().slice(); // utiliser slice pour obtenir une nouvelle copie du tableau
                    // retirer le noeud du tableau
                    nodes.splice(nodes.indexOf(e.target), 1);
                    transformer.nodes(nodes);
                } else if (metaPressed && !isSelected) {
                    // ajouter le noeud à la sélection
                    const nodes = transformer.nodes().concat([e.target]);
                    transformer.nodes(nodes);
                }
            }
        });

        stage.on('contextmenu', (e) => {
            e.evt.preventDefault(); // Double sécurité

            const pointerPosition = stage.getPointerPosition();

            const container = stage.container();
            const containerRect = container.getBoundingClientRect();
            const menuPosition = new Position(
                containerRect.left + pointerPosition.x,
                containerRect.top + pointerPosition.y
            );

            const selectedNodes = transformer.nodes();

            canvasState.contextMenu.show(menuPosition, selectedNodes);
        });
    }

    // Retourne la position du pointeur transformé par l'echelle
    getTransformedPointer() {
        const stage = canvasState.stage;
        const pointer = stage.getPointerPosition();
        return new Position(
            (pointer.x - stage.x()) / stage.scaleX(),
            (pointer.y - stage.y()) / stage.scaleY()
        );
    }
}

export default EventManager