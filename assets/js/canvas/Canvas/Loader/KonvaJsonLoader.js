import LoaderInterface from "./LoaderInterface.js";
import Konva from "konva";

class KonvaJsonLoader extends LoaderInterface {
    load(canvasData, canvasContainerId) {
        return Konva.Node.create(canvasData, canvasContainerId);
    }
}

export default KonvaJsonLoader