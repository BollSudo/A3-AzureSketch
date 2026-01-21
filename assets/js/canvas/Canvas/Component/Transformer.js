import Konva from "konva";
import AbstractComponent from "./AbstractComponent";
import canvasState from "../CanvasState";
import TransformShapeCommand from "../../Command/TransformShapeCommand";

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

        let initialTransforms = new Map();

        transformer.on("transformstart", () => {
            const nodes = transformer.nodes();
            if (!nodes.length) return;
            initialTransforms.clear();
            nodes.forEach(node => {
                initialTransforms.set(node.id(), {
                    x: node.x(),
                    y: node.y(),
                    scaleX: node.scaleX(),
                    scaleY: node.scaleY(),
                    rotation: node.rotation(),
                    width: node.width(),
                    height: node.height(),
                });
            });
        });

        transformer.on("transformend", () => {
            const nodes = transformer.nodes();
            if (!nodes.length) return;

            const command = new TransformShapeCommand(nodes, new Map(initialTransforms));

            // Revert nodes to initial state
            nodes.forEach(node => {
                const initialTransform = initialTransforms.get(node.id());
                if (initialTransform) {
                    node.x(initialTransform.x);
                    node.y(initialTransform.y);
                    node.scaleX(initialTransform.scaleX);
                    node.scaleY(initialTransform.scaleY);
                    node.rotation(initialTransform.rotation);
                    node.width(initialTransform.width);
                    node.height(initialTransform.height);
                }

            });

            canvasState.execute(command);
            initialTransforms.clear();
        });

        return transformer;
    }
}

export default Transformer;