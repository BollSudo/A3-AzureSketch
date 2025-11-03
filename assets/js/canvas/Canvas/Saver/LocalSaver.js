import SaverInterface from "./SaverInterface.js";
import {STORAGE_KEYS} from "../constants/storageKeys";

class LocalSaver extends SaverInterface {
    async save(serializedData, canvasId) {
        localStorage.setItem(STORAGE_KEYS.CANVAS, serializedData);
    }
}

export default LocalSaver