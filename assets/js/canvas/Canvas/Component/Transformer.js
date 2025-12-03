import Konva from "konva";
import AbstractComponent from "./AbstractComponent";

class Transformer extends AbstractComponent {
    constructor() {
        super();
        return new Konva.Transformer({
            ignoreStroke: true,
            anchorSize: 15,
            nodes: [],
            enabledAnchors: [
                "top-left", "top-right", "bottom-left", "bottom-right",
                "top-center", "bottom-center", "middle-left", "middle-right"
            ],
            rotateEnabled: false,
            rotationSnap: 15,
            name: 'global-transformer'
        });
    }
}

export default Transformer;