import SaverInterface from "./SaverInterface.js";
import {saveFile} from "../../../utils/saveFile";

class FileJSONSaver extends SaverInterface {
    async save(serializedData, canvasId) {
        const blob = new Blob([serializedData], { type: "application/json" });
        const types = [{
            description: 'AzureSketch JSON File',
            accept: {
                'application/json': ['.json'],
            },
        }]
        await saveFile(blob, "dessin.json", types)
    }
}

export default FileJSONSaver