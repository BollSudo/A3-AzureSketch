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
                "top-center", "bottom-center",
                "middle-left", "middle-right"
            ],
            rotateEnabled: false,
            rotationSnap: 15,
            name: "global-transformer"
        });

        transformer.on("transformend", () => {
            const nodes = transformer.nodes();
            if (!nodes.length) return;

            nodes.forEach((node) => {
                if (typeof node.points === "function") {
                    return;
                }

                if (typeof node.width === "function" && typeof node.height === "function") {
                    node.width(node.width() * node.scaleX());
                    node.height(node.height() * node.scaleY());

                    node.scaleX(1);
                    node.scaleY(1);
                }
                if (typeof node.radiusX === "function" && typeof node.radiusY === "function") {
                    node.radiusX(node.radiusX() * node.scaleX());
                    node.radiusY(node.radiusY() * node.scaleY());

                    node.scaleX(1);
                    node.scaleY(1);
                }
            });
        });

        return transformer;
    }
}

export default Transformer;