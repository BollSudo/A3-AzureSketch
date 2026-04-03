import {STORAGE_KEYS} from "../canvas/Canvas/constants/storageKeys";
import JSONValidator from "../canvas/Canvas/Validator/JSONValidator";

/**
 * Retrieves Canvas Json Data from local storage
 * @returns {string | null} string if valid JSON null otherwise
 */
export function getCanvasJsonDataFromLocal() {
    const data = localStorage.getItem(STORAGE_KEYS.CANVAS);
    const validator = new JSONValidator();
    if (data === null) return null;

    try {
        const parsed = JSON.parse(data);
        if (validator.validate(parsed)) return data;
    } catch (e) {
        console.error("Invalid JSON")
    }

    return null
}
