import Konva from 'konva';
import canvasState from './CanvasState.js';
import KonvaJsonLoader from './Loader/KonvaJsonLoader.js';
import KonvaJsonSerializer from './Saver/Serializer/KonvaJsonSerializer.js';
import RemoteSaver from "./Saver/RemoteSaver";
import {debounce} from "../../utils/performance";
import {MessageFlashTypes, showClientFlashMessage} from "../../flash";
import SelectionRect from "./Component/SelectionRect";
import Transformer from "./Component/Transformer";
import TextStrategy from "../Shape/Strategy/TextStrategy.js";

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
        this.serializer = new KonvaJsonSerializer();
        this.container = container
        this.canvasId = canvasId;
    }

    initialize(canvasData = null) {
        if (canvasData !== null) {
            this.load(canvasData);
        } else {
            this.createNew();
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

    load(canvasData) {
        try {
            canvasState.stage = this.loader.load(canvasData, this.container.id);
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

            const serializedData = this.serializer.serialize(tempStage);
            await this.saver.save(serializedData, this.canvasId);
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