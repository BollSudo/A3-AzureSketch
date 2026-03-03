import FileJSONSaver from "./Canvas/Saver/FileJSONSaver";
import {debounce} from "../utils/performance";

/**
 * Enable the export as JSON feature
 * @param {CanvasManager} canvasManager
 * @param {HTMLButtonElement} triggerBtn
 */
export function enableExportAsJson(canvasManager, triggerBtn) {
    const actualSaver = canvasManager.getSaver()
    triggerBtn.addEventListener('click', debounce(async () => {
        try {
            canvasManager.cancelAutoSave();
            canvasManager.setSaver(new FileJSONSaver());
            await canvasManager.save();
        } catch (e) {
            console.error("Erreur lors de l'exportation en JSON");
        } finally {
            canvasManager.setSaver(actualSaver);
        }
    },500));
}



