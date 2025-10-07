import Konva from 'konva';
import canvasState from './CanvasState.js';

// Cette classe s'occupe d'initialiser le canvas avec Konva
class CanvasManager {
    constructor(containerId) {
        // console.log(Konva.version);
        const container = document.getElementById(containerId);
        if (!container)
            throw new Error(`Canvas container ${containerId} does not exist.`);

        this.loader = null; // TODO (si jamais plusieurs methodes de chargement)
        this.saver = null; // TODO (si jamais plusieurs methodes de sauvegarde)

        const stage = new Konva.Stage({
            container: containerId,
            width: container.clientWidth,
            height: container.clientHeight,
            draggable: false,
        });
        const layer = new Konva.Layer();
        stage.add(layer);
        canvasState.stage = stage;
        canvasState.layer = layer;

        // Canvas responsive
        window.addEventListener('resize', () => {
            stage.width(container.clientWidth);
            stage.height(container.clientHeight);
            stage.batchDraw();
        });
    }

    load() {} // TODO
    save() {} // TODO
}

export default CanvasManager;