import Konva from 'konva';
import canvasState from './CanvasState.js';
import KonvaJsonLoader from './Loader/KonvaJsonLoader.js';
import JsonSerializer from './Saver/Serializer/JsonSerializer.js';
import RemoteSaver from "./Saver/RemoteSaver";
import {debounce} from "../../utils/performance";
import {MessageFlashTypes, showClientFlashMessage} from "../../flash";
import SelectionRect from "./Component/SelectionRect";
import Transformer from "./Component/Transformer";
import constraintManager from "../Constraint/ConstraintManager";
import {ConstraintDebugPanel} from "../Constraint/debug/ConstraintDebugPanel";
import TextStrategy from "../Shape/Strategy/TextStrategy.js";
import {saveFile} from "../../utils/saveFile";
import JSONValidator from "./Validator/JSONValidator";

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
        this.validator = new JSONValidator();
        this.container = container;
        this.canvasId = canvasId;
        this.autoSaveHandler = null;
    }

    /**
     * Process Canvas Json data : parse and validate
     * @param canvasDataJson
     * @returns {any|null}
     */
    process(canvasDataJson = null) {
        if (!canvasDataJson) return null;
        const canvasData = JSON.parse(canvasDataJson);
        if (this.validator.validate(canvasData)) {
            return canvasData;
        } else {
            throw new Error("Invalid JSON");
        }
    }

    /**
     * Initialize canvas
     * @param canvasData valid and parsed data (can be null for empty data)
     */
    initialize(canvasData) {
        if (canvasData !== null) {
            this.loadStage(canvasData.stage);
            this.loadConstraints(canvasData.constraints);
        } else {
            this.createNew();
        }
        // auto-save
        this.autoSaveHandler = debounce(() => this.save(), 2000);
        canvasState.stage.on('mousedown mouseup touchstart touchend', this.autoSaveHandler);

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

        this.initializeUILayer(stage);
        this.initializeTextNodes(stage);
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

    setupDebugTools() {
        new ConstraintDebugPanel(constraintManager);
    }

    loadStage(data) {
        try {
            this.container.innerHTML = '';
            canvasState.stage = this.loader.load(data, this.container.id);
            canvasState.stage.width(this.container.clientWidth);
            canvasState.stage.height(this.container.clientHeight);
            canvasState.layer = canvasState.stage.findOne('.main-layer');
            canvasState.selectionRectangle = canvasState.stage.findOne('.selection-rect');

            this.initializeUILayer(canvasState.stage);
            this.initializeTextNodes(canvasState.stage);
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

    extractDrawingLayer() {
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

        return tempStage;
    }

    async save(withFlash = false) {
        try {
            const tempStage = this.extractDrawingLayer();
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

    /**
     * @returns {SaverInterface}
     */
    getSaver() {
        return this.saver;
    }

    cancelAutoSave() {
        this.autoSaveHandler?.cancel()
    }

    initializeTextNodes(stage) {
        if (!stage) {
            return;
        }
        const textNodes = stage.find('Text');
        textNodes.forEach(textNode => {
            TextStrategy.reattachToTextNode(textNode);
        });
    }

    /**
     * Completely replaces the current stage with new data from a JSON string
     * @param {string} canvasDataJson
     */
    importFromJson(canvasDataJson) {
        try {
            const canvasData = this.process(canvasDataJson);
            if (!canvasData) return;

            constraintManager?.reset();
            canvasState?.stage.destroy();
            this.initialize(canvasData);

            showClientFlashMessage("Importation réussie", MessageFlashTypes.SUCCESS);
        } catch (error) {
            showClientFlashMessage("Le fichier JSON est invalide", MessageFlashTypes.DANGER);
        }
    }

    async exportToImage(format = 'png') {
        const stage = this.extractDrawingLayer();
        if (!stage) {
            throw new Error("Stage not defined");
        }

        const dataURL = stage.toDataURL({
            mimeType: `image/${format}`,
            quality: 1,
            pixelRatio: 2,
        });

        const res = await fetch(dataURL);
        const blob = await res.blob();
        const types = [{
            description: `AzureSketch Image ${format.toUpperCase()}`,
            accept: { [`image/${format}`]: [`.${format}`] }
        }];

        await saveFile(blob, `dessin.${format}`, types);
    }
}

export default CanvasManager;