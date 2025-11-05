import Konva from 'konva';
import canvasState from './CanvasState.js';
import KonvaJsonLoader from './Loader/KonvaJsonLoader.js';
import KonvaJsonSerializer from './Saver/Serializer/KonvaJsonSerializer.js';
import RemoteSaver from "./Saver/RemoteSaver";
import {debounce} from "../../utils/performance";
import {MessageFlashTypes, showClientFlashMessage} from "../../flash";
import LockIcon from "./Component/LockIcon";
import SelectionRect from "./Component/SelectionRect";
import Transformer from "./Component/Transformer";

// Cette classe s'occupe d'initialiser le canvas avec Konva
class CanvasManager {

    /**
     * @param containerId {string}
     * @param canvasId {null|string}
     * @param saver {SaverInterface}
     */
    constructor(containerId, canvasId = null, saver = new RemoteSaver()) {
        // console.log(Konva.version);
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
        const layerUI = new Konva.Layer({name: 'ui-layer'});
        const transformer = new Transformer();
        const transformerGroup = new Konva.Group({name: 'transformer-group'});
        const selectionRectangle = new SelectionRect();
        const lockIcon = new LockIcon();

        transformerGroup.add(transformer);
        transformerGroup.add(lockIcon);
        layerUI.add(transformerGroup);
        layer.add(selectionRectangle);
        stage.add(layer);
        stage.add(layerUI);

        canvasState.stage = stage;
        canvasState.layer = layer;
        canvasState.layerUI = layerUI;
        canvasState.transformer = transformer;
        canvasState.selectionRectangle = selectionRectangle;
        canvasState.lockIcon = lockIcon;
    }

    load(canvasData) {
        try {
            canvasState.stage = this.loader.load(canvasData, this.container.id);
            canvasState.layer = canvasState.stage.findOne('.main-layer');
            canvasState.layerUI = canvasState.stage.findOne('.ui-layer');
            canvasState.transformer = canvasState.stage.findOne('.global-transformer');
            canvasState.selectionRectangle = canvasState.stage.findOne('.selection-rect');
            canvasState.lockIcon = canvasState.stage.findOne('.lock-icon');
        } catch (error) {
            console.error("Error loading canvas: ", error);
            canvasState.stage = null;
            showClientFlashMessage("Erreur lors du chargement du dessin", MessageFlashTypes.DANGER);
        }
    }

    async save(withFlash = false) {
        try {
            const serializedData = this.serializer.serialize(canvasState.stage)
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