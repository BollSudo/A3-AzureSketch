import canvasState from "./CanvasState.js";
import ShapeFactory from "../Shape/ShapeFactory.js";
import Position from "../Geometry2D/Position.js";
import ToolType from "../Tool/ToolType.js";
import Konva from 'konva';
import ShapeType from "../Shape/ShapeType";

// Classe responsable de la gestion des événements sur le canvas
class EventManager {
    constructor() {
        this.stage = canvasState.stage;
        this.layer = canvasState.layer;
        this.transformer = null;
        this.selectionRectangle = null;
        this.selectionRect = { x1: 0, y1: 0, x2: 0, y2: 0 };

        this.initializeComponents();
        this.setupEventHandlers();
    }

    initializeComponents() {
        // Création du transformer pour l'outil SELECT
        this.transformer = new Konva.Transformer({
            ignoreStroke: true,
            anchorSize: 15,
        });
        this.layer.add(this.transformer);
        canvasState.transformer = this.transformer;

        // Création du rectangle de sélection (outil SELECT)
        this.selectionRectangle = new Konva.Rect({
            fill: 'rgba(0,0,255,0.5)',
            visible: false,
        });
        this.layer.add(this.selectionRectangle);
        canvasState.selectionRectangle = this.selectionRectangle;
    }

    setupEventHandlers() {
        this.stage.on('wheel', (e) => this.handleZoom(e));
        this.stage.on('mousedown', (e) => this.handleMouseDown(e));
        this.stage.on('mousemove', (e) => this.handleMouseMove(e));
        this.stage.on('mouseup', () => this.handleMouseUp());
        this.stage.on('click', (e) => this.handleClick(e));
    }

    // ========== Gestion du zoom ==========
    handleZoom(e) {
        e.evt.preventDefault();
        const oldScale = this.stage.scaleX();
        const pointer = this.stage.getPointerPosition();
        const scaleBy = 1.05;
        const zoom = e.evt.deltaY > 0 ? 1 / scaleBy : scaleBy;
        const newScale = oldScale * zoom;
        const mousePointTo = new Position(
            (pointer.x - this.stage.x()) / oldScale,
            (pointer.y - this.stage.y()) / oldScale
        );
        this.stage.scale({ x: newScale, y: newScale });
        canvasState.scale = newScale;

        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale,
        };

        this.stage.position(newPos);
        this.stage.batchDraw();
    }

    // ========== Gestion du mousedown ==========
    handleMouseDown(e) {
        if (this.handleShapeDrawing(e)) return;
        if (this.handleSelectionRectangleStart(e)) return;
    }

    handleShapeDrawing(e) {
        if (canvasState.activeShapeTool === null) return false;

        canvasState.isDrawing = true;
        canvasState.startPosition = this.getTransformedPointer();
        const shapeFactory = new ShapeFactory();
        canvasState.currentShape = shapeFactory.createShape(
            canvasState.activeShapeTool,
            canvasState.startPosition,
            {}
        );
        this.layer.add(canvasState.currentShape);
        return true;
    }

    handleSelectionRectangleStart(e) {
        if (canvasState.activeActionTool !== ToolType.SELECT) return false;
        
        // Ne pas créer si le mousedown était sur une forme
        if (e.target !== this.stage) return false;

        const pos = this.getTransformedPointer();
        this.selectionRect.x1 = pos.x;
        this.selectionRect.y1 = pos.y;
        this.selectionRect.x2 = pos.x;
        this.selectionRect.y2 = pos.y;

        this.selectionRectangle.setAttrs({
            x: this.selectionRect.x1,
            y: this.selectionRect.y1,
            width: 0,
            height: 0,
            visible: true,
        });
        return true;
    }

    // ========== Gestion du mousemove ==========
    handleMouseMove(e) {
        if (this.handleShapeDrawingMove()) return;
        if (this.handleSelectionRectangleMove()) return;
    }

    handleShapeDrawingMove() {
        if (!canvasState.isDrawing || canvasState.activeShapeTool === ShapeType.TEXT) return false;

        const currentPosition = this.getTransformedPointer();
        const ShapeStrategyClass = ShapeFactory.strategies[canvasState.activeShapeTool];
        if (!ShapeStrategyClass) return false;

        const shapeStrategy = new ShapeStrategyClass();
        shapeStrategy.update(canvasState.currentShape, canvasState.startPosition, currentPosition);
        this.transformer.moveToTop();
        this.layer.batchDraw();
        return true;
    }

    handleSelectionRectangleMove() {
        if (canvasState.activeActionTool !== ToolType.SELECT || !this.selectionRectangle.visible()) {
            return false;
        }

        const pos = this.getTransformedPointer();
        this.selectionRect.x2 = pos.x;
        this.selectionRect.y2 = pos.y;

        this.selectionRectangle.setAttrs({
            x: Math.min(this.selectionRect.x1, this.selectionRect.x2),
            y: Math.min(this.selectionRect.y1, this.selectionRect.y2),
            width: Math.abs(this.selectionRect.x2 - this.selectionRect.x1),
            height: Math.abs(this.selectionRect.y2 - this.selectionRect.y1),
        });
        return true;
    }

    // ========== Gestion du mouseup ==========
    handleMouseUp() {
        if (this.handleShapeDrawingEnd()) return;
        if (this.handleSelectionRectangleEnd()) return;
    }

    handleShapeDrawingEnd() {
        if (!canvasState.isDrawing) return false;

        const shape = canvasState.currentShape;
        shape.on("mousedown", () => {
            if (canvasState.activeActionTool === ToolType.SELECT) {
                shape.draggable(true);
            }
        });
        shape.on("mouseup", () => shape.draggable(false));
        canvasState.isDrawing = false;
        return true;
    }

    handleSelectionRectangleEnd() {
        if (canvasState.activeActionTool !== ToolType.SELECT || !this.selectionRectangle.visible()) {
            return false;
        }

        // Cacher le rectangle de sélection après un court délai
        setTimeout(() => {
            this.selectionRectangle.visible(false);
        });

        const shapes = this.stage.find('.shape');
        const box = this.selectionRectangle.getClientRect();
        const selected = shapes.filter((shape) =>
            Konva.Util.haveIntersection(box, shape.getClientRect())
        );

        this.setTransformerForNodes(selected);
        return true;
    }

    // ========== Gestion du click ==========
    handleClick(e) {
        this.handleTextLocalTransformerClick(e);
        
        if (this.handleDeleteToolClick(e)) return;
        if (this.handleSelectToolClick(e)) return;
    }

    handleTextLocalTransformerClick(e) {
        // Cacher les transformers locaux des textes si aucun outil actif
        if (canvasState.activeActionTool !== null || canvasState.activeShapeTool !== null) return;

        const allTexts = this.stage.find('Text');
        allTexts.forEach(textNode => {
            if (textNode._localTransformer && textNode._localTransformer.visible()) {
                const clickedNode = e.target;
                const isClickOnTextOrTransformer = 
                    clickedNode === textNode || 
                    clickedNode.getParent() === textNode._localTransformer ||
                    (clickedNode.hasName && clickedNode.hasName('_anchor')) ||
                    clickedNode === textNode._localTransformer;
                
                if (!isClickOnTextOrTransformer && clickedNode !== this.stage && clickedNode !== this.layer) {
                    textNode._localTransformer.hide();
                    this.layer.batchDraw();
                }
            }
        });
    }

    handleDeleteToolClick(e) {
        if (canvasState.activeActionTool !== ToolType.DELETE) return false;

        const target = e.target;
        if (!target || target === this.stage || target === this.layer) return false;

        target.destroy();
        this.layer.batchDraw();
        return true;
    }

    handleSelectToolClick(e) {
        if (canvasState.activeActionTool !== ToolType.SELECT) return false;

        // Ignorer si on vient de finir une sélection avec rectangle
        if (this.selectionRectangle.visible() && 
            this.selectionRectangle.width() > 0 && 
            this.selectionRectangle.height() > 0) {
            return true;
        }

        // Clic sur le stage : désélectionner tout
        if (e.target === this.stage) {
            this.deselectAll();
            return true;
        }

        // Clic sur un objet qui n'est pas une forme : ignorer
        if (!e.target.hasName('shape')) {
            return true;
        }

        // Gérer la sélection simple ou multiple (avec Ctrl/Shift)
        this.handleShapeSelection(e);
        return true;
    }

    handleShapeSelection(e) {
        const metaPressed = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey;
        const isSelected = this.transformer.nodes().indexOf(e.target) >= 0;
        const currentNodes = this.transformer.nodes().slice();

        if (!metaPressed && !isSelected) {
            // Sélectionner une seule forme
            this.setTransformerForNodes([e.target]);
        } else if (metaPressed && isSelected) {
            // Retirer de la sélection
            const newNodes = currentNodes.filter(node => node !== e.target);
            this.setTransformerForNodes(newNodes);
        } else if (metaPressed && !isSelected) {
            // Ajouter à la sélection
            this.setTransformerForNodes([...currentNodes, e.target]);
        }
    }

    deselectAll() {
        this.setTransformerForNodes([]);
        this.hideAllTextLocalTransformers();
        this.layer.batchDraw();
    }

    hideAllTextLocalTransformers() {
        const allTexts = this.stage.find('Text');
        allTexts.forEach(textNode => {
            if (textNode._localTransformer) {
                textNode._localTransformer.hide();
            }
        });
    }

    // ========== Gestion du transformer ==========
    setTransformerForNodes(nodes) {
        // Nettoyer d'abord les contraintes des nodes précédemment sélectionnés
        const previousNodes = this.transformer.nodes();
        this.cleanupTransformConstraints(previousNodes);

        if (!nodes || nodes.length === 0) {
            this.transformer.nodes([]);
            return;
        }

        this.hideTextLocalTransformers(nodes);
        this.configureTransformerAnchors(nodes);
        this.transformer.nodes(nodes);
        this.setupTransformConstraints(nodes);
    }

    hideTextLocalTransformers(nodes) {
        nodes.forEach(node => {
            if (node && this.isTextNode(node) && node._localTransformer) {
                node._localTransformer.hide();
            }
        });
    }

    configureTransformerAnchors(nodes) {
        const DEFAULT_ANCHORS = [
            'top-left', 'top-center', 'top-right',
            'middle-right',
            'bottom-right', 'bottom-center', 'bottom-left',
            'middle-left'
        ];

        const isOnlyText = nodes.every(n => this.isTextNode(n));
        const isMultipleShapes = nodes.length > 1;

        if (isOnlyText || isMultipleShapes) {
            // Désactiver le redimensionnement pour texte ou plusieurs formes
            this.transformer.enabledAnchors([]);
        } else {
            // Une seule forme (non-texte) : toutes les ancres activées
            this.transformer.enabledAnchors(DEFAULT_ANCHORS);
        }
    }

    setupTransformConstraints(nodes) {
        const isMultipleShapes = nodes.length > 1;

        nodes.forEach(node => {
            if (!node) return;

            if (this.isTextNode(node)) {
                this.setupTextTransformConstraint(node);
            } else if (isMultipleShapes) {
                this.setupMultipleShapesTransformConstraint(node);
            } else {
                // Une seule forme : permettre toutes les transformations
                node.off('transform');
            }
        });
    }

    cleanupTransformConstraints(nodes) {
        // Nettoyer les handlers des nodes qui ne sont plus sélectionnés
        if (!nodes || nodes.length === 0) return;

        nodes.forEach(node => {
            if (!node) return;

            // Pour les textes, supprimer seulement le handler du transformer global
            // Le handler du transformer local reste pour permettre son fonctionnement
            if (this.isTextNode(node) && node._globalTransformHandler) {
                node.off('transform', node._globalTransformHandler);
                delete node._globalTransformHandler;
                
                // Si le transformer local n'est pas visible, nettoyer complètement
                if (!node._localTransformer || !node._localTransformer.visible()) {
                    // Le handler du transformer local sera géré par TextStrategy.js
                }
            } else {
                // Pour les autres formes, supprimer tous les listeners transform
                node.off('transform');
            }
        });
    }

    setupTextTransformConstraint(node) {
        node._originalTextWidth = node.width();
        
        // Supprimer l'ancien handler du transformer global s'il existe
        if (node._globalTransformHandler) {
            node.off('transform', node._globalTransformHandler);
        }
        
        // Créer un nouveau handler qui vérifie si le transformer local est actif
        const globalTransformHandler = function () {
            // Si le transformer local est visible, ne pas appliquer les contraintes du transformer global
            // Cela permet au transformer local de fonctionner normalement
            if (this._localTransformer && this._localTransformer.visible() && 
                canvasState.activeActionTool !== ToolType.SELECT) {
                return; // Laisser le transformer local gérer la transformation
            }
            
            // Sinon, appliquer les contraintes du transformer global (pas de redimensionnement)
            this.width(this._originalTextWidth);
            this.scaleX(1);
            this.scaleY(1);
            canvasState.layer.batchDraw();
        };
        
        node.on('transform', globalTransformHandler);
        node._globalTransformHandler = globalTransformHandler; // Stocker la référence pour pouvoir le supprimer
    }

    setupMultipleShapesTransformConstraint(node) {
        const originalScaleX = node.scaleX();
        const originalScaleY = node.scaleY();
        node.off('transform');
        node.on('transform', function () {
            this.scaleX(originalScaleX);
            this.scaleY(originalScaleY);
            canvasState.layer.batchDraw();
        });
    }

    // ========== Helpers ==========
    isTextNode(node) {
        return node && typeof node.getClassName === 'function' && node.getClassName() === 'Text';
    }

    // Retourne la position du pointeur transformé par l'échelle
    getTransformedPointer() {
        const pointer = this.stage.getPointerPosition();
        return new Position(
            (pointer.x - this.stage.x()) / this.stage.scaleX(),
            (pointer.y - this.stage.y()) / this.stage.scaleY()
        );
    }
}

export default EventManager