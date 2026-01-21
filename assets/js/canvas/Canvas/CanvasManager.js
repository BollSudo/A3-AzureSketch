import Konva from 'konva';
import canvasState from './CanvasState.js';
import KonvaJsonLoader from './Loader/KonvaJsonLoader.js';
import JsonSerializer from './Saver/Serializer/JsonSerializer.js';
import RemoteSaver from "./Saver/RemoteSaver";
import {debounce} from "../../utils/performance";
import {MessageFlashTypes, showClientFlashMessage} from "../../flash";
import SelectionRect from "./Component/SelectionRect";
import Transformer from "./Component/Transformer";
import TextStrategy from "../Shape/Strategy/TextStrategy.js";
import constraintManager from "../Constraint/ConstraintManager";
import {ConstraintDebugPanel} from "../Constraint/debug/ConstraintDebugPanel";
import ConstraintVisualizer from '../Constraint/ConstraintVisualizer';

class CanvasManager {

    /**
     * @param containerId {string}
     * @param canvasId {null|string}
     * @param saver {SaverInterface}
     */
    constructor(containerId, canvasId = null, saver = new RemoteSaver()) {
        const container = document.getElementById(containerId);
        if (!container)
            throw new Error(`Canvas container ${containerId} does not exist.`);

        this.saver = saver;
        this.loader = new KonvaJsonLoader();
        this.serializer = new JsonSerializer();
        this.container = container;
        this.canvasId = canvasId;
    }

    initialize(canvasDataJson = null) {
        if (canvasDataJson !== null) {
            const canvasData = JSON.parse(canvasDataJson);
            this.loadStage(canvasData.stage);
            this.loadConstraints(canvasData.constraints);
        } else {
            this.createNew();
        }
        if (APP_DEBUG) {
            this.initializeDebugTools();
            this.initializeVisualizer();
        }
        // auto-save
        const autoSaveHandler = debounce(() => this.save(), 2000);
        canvasState.stage.on('mousedown mouseup touchstart touchend', autoSaveHandler);

        // Canvas responsive
        window.addEventListener('resize', () => {
            canvasState.stage.width(this.container.clientWidth);
            canvasState.stage.height(this.container.clientHeight);
            canvasState.stage.batchDraw();
        });
    }

    createNew() {
        const stage = new Konva.Stage({
            container: this.container.id,
            width: this.container.clientWidth,
            height: this.container.clientHeight,
            draggable: false,
        });
        const layer = new Konva.Layer({name: 'main-layer'});
        const selectionRectangle = new SelectionRect();

        layer.add(selectionRectangle);
        stage.add(layer);

        canvasState.stage = stage;
        canvasState.layer = layer;
        canvasState.selectionRectangle = selectionRectangle;
        canvasState.saveHistory();

        this.initializeUILayer(stage);
    }

    initializeUILayer(stage) {
        const layerUI = new Konva.Layer({name: 'ui-layer'});
        const transformer = new Transformer();
        const transformerGroup = new Konva.Group({name: 'transformer-group'});

        transformerGroup.add(transformer);
        layerUI.add(transformerGroup);
        stage.add(layerUI);

        canvasState.layerUI = layerUI;
        canvasState.transformer = transformer;
    }

    initializeDebugTools() {
        new ConstraintDebugPanel(constraintManager);
    }

    initializeVisualizer() {
        new ConstraintVisualizer(constraintManager);
    }

    loadStage(data) {
        try {
            canvasState.stage = this.loader.load(data, this.container.id);
            canvasState.layer = canvasState.stage.findOne('.main-layer');
            canvasState.selectionRectangle = canvasState.stage.findOne('.selection-rect');

            this.initializeUILayer(canvasState.stage);
            // Reattach transformers and event handlers to text nodes
            // Text nodes lose their transformers and event handlers when loaded from JSON
            this.reattachTextNodes();
        } catch (error) {
            console.error("Error loading canvas: ", error);
            canvasState.stage = null;
            showClientFlashMessage("Erreur lors du chargement du dessin", MessageFlashTypes.DANGER);
        }
    }

    loadConstraints(data) {
        try {
            constraintManager.load(data, canvasState.stage);
        } catch (error) {
            console.error("Error loading constraints: ", error);
            showClientFlashMessage("Erreur lors du chargement des contraintes", MessageFlashTypes.DANGER);
        }
    }

    /**
     * Reattach transformers and event handlers to all text nodes in the layer
     * This is necessary because transformers and event handlers are not serialized with Konva nodes
     */
    reattachTextNodes() {
        if (!canvasState.layer) {
            return;
        }

        // Find all text nodes in the layer
        const textNodes = canvasState.layer.find('Text');

        // Reattach transformers and event handlers to each text node
        textNodes.forEach(textNode => {
            TextStrategy.reattachToTextNode(textNode);
        });
    }

    async save(withFlash = false) {
        try {
            // EXCLUDE UI LAYER FROM SAVE
            const shapeLayers = canvasState.stage.children.filter(
                layer => layer !== canvasState.layerUI
            );

            const tempContainer = document.createElement('div');
            const tempStage = new Konva.Stage({
                container: tempContainer,
                width: canvasState.stage.width(),
                height: canvasState.stage.height(),
                draggable: false,
            });

            tempStage.x(canvasState.stage.x());
            tempStage.y(canvasState.stage.y());
            tempStage.scaleX(canvasState.stage.scaleX());
            tempStage.scaleY(canvasState.stage.scaleY());
            shapeLayers.forEach(layer => tempStage.add(layer.clone({})));

            const constraintsData = constraintManager.getSaveData();
            const stageJson = tempStage.toJSON();
            const savedData = {
                stage: JSON.parse(stageJson),
                constraints: constraintsData,
            };

            const savedJSON = this.serializer.serialize(savedData);
            await this.saver.save(savedJSON, this.canvasId);
            if (withFlash) showClientFlashMessage("Dessin sauvegardé", MessageFlashTypes.SUCCESS);
        } catch (error) {
            console.error("Error saving canvas: ", error);
            if (withFlash) showClientFlashMessage("Erreur lors de la sauvegarde du dessin", MessageFlashTypes.DANGER);
        }
    }

    /**
     * @param saver {SaverInterface}
     */
    setSaver(saver) {
        this.saver = saver;
    }
}

export default CanvasManager;