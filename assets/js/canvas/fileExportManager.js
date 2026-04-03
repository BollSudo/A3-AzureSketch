import {debounce} from "../utils/performance";
import FileSaver from "./Canvas/Saver/FileSaver";

/**
 * Enable the export as JSON feature
 * @param {CanvasManager} canvasManager
 * @param {HTMLButtonElement} triggerBtn
 */
export function enableFileExportAsJson(canvasManager, triggerBtn) {
    const actualSaver = canvasManager.getSaver()
    triggerBtn.addEventListener('click', debounce(async () => {
        try {
            canvasManager.cancelAutoSave();
            canvasManager.setSaver(new FileSaver());
            await canvasManager.save();
        } catch (e) {
            console.error("Erreur lors de l'exportation en JSON");
        } finally {
            canvasManager.setSaver(actualSaver);
        }
    },500));
}

export function enableFileExportAsImage(canvasManager, triggerBtn, format) {
    triggerBtn.addEventListener('click', debounce(async () => {
        try {
            canvasManager.cancelAutoSave();
            await canvasManager.exportToImage(format);
        } catch (e) {
            console.error("Erreur lors de l'exportation en Image");
        }
    },500));
}
