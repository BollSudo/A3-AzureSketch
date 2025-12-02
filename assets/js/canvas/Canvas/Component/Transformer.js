import Konva from "konva";
import AbstractComponent from "./AbstractComponent";
import canvasState from "../CanvasState";

class Transformer extends AbstractComponent {
    constructor() {
        super();
        const transformer = new Konva.Transformer({
            ignoreStroke: true,
            anchorSize: 15,
            nodes: [],
            enabledAnchors: [
                "top-left", "top-right", "bottom-left", "bottom-right",
                "top-center", "bottom-center", "middle-left", "middle-right"
            ],
            rotationSnap: 15,
            name: 'global-transformer'
        });

        transformer.on("transformend", () => {
            canvasState.saveHistory();
        });

        return transformer;

    }
}

export default Transformer;