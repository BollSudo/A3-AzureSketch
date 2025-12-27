import SaverInterface from "./SaverInterface.js";
import { persist } from "../../api/canvasApi";

class RemoteSaver extends SaverInterface {
    async save(serializedData, canvasId) {
        const response = await persist(serializedData, canvasId);
        if (!response.ok) {
            throw new Error(response.statusText);
        }
    }
}

export default RemoteSaver