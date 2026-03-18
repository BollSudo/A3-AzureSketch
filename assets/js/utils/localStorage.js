import {STORAGE_KEYS} from "../canvas/Canvas/constants/storageKeys";

/**
 * Retrieves Canvas Json Data from local storage
 * @returns {string | null} string if valid JSON null otherwise
 */
export function getCanvasJsonDataFromLocal() {
    const data = localStorage.getItem(STORAGE_KEYS.CANVAS);
    if (data === null) return null;

    try {
        const parsed = JSON.parse(data);
        if (parsed.stage && parsed.stage.className === 'Stage' && parsed.constraints) {
            return data
        }
    } catch (e) {
        console.error("Invalid JSON")
    }

    return null
}
