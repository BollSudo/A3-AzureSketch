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
            flipEnabled: false,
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
                const fontSize = typeof node.fontSize === "function" ? node.fontSize() : undefined;
                initialTransforms.set(node.id(), {
                    x: node.x(),
                    y: node.y(),
                    scaleX: node.scaleX(),
                    scaleY: node.scaleY(),
                    rotation: node.rotation(),
                    width: node.width(),
                    height: node.height(),
                    fontSize
                });
            });
        });

        transformer.on("transform", () => {
            const nodes = transformer.nodes();
            if (!nodes.length) {
                return;
            }

            const anchor = transformer.getActiveAnchor();
            const isProportional = [
                "top-left",
                "top-right",
                "bottom-left",
                "bottom-right"
            ].includes(anchor);

            nodes.forEach(node => {
                if (node.className !== "Text") return;
                const scaleX = node.scaleX();
                const scaleY = node.scaleY();

                if (typeof node.width === "function" && typeof node.height === "function") {
                    const newWidth = node.width() * Math.abs(scaleX);
                    const newHeight = node.height() * Math.abs(scaleY);

                    node.width(newWidth);
                    node.height(newHeight);

                    if (isProportional) {
                        const originalAspectRatio = initialTransforms.get(node.id())?.width /
                            initialTransforms.get(node.id())?.height || 1;
                        node.height(newWidth / originalAspectRatio);
                    }
                }

                node.scaleX(scaleX < 0 ? -1 : 1);
                node.scaleY(scaleY < 0 ? -1 : 1);
            });

            transformer.forceUpdate();
            canvasState.layer.batchDraw();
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
                    if (typeof initialTransform.width !== "undefined") {
                        node.width(initialTransform.width);
                    }
                    if (typeof initialTransform.height !== "undefined") {
                        node.height(initialTransform.height);
                    }
                    if (typeof initialTransform.fontSize !== "undefined" && typeof node.fontSize === "function") {
                        node.fontSize(initialTransform.fontSize);
                    }
                }

            });

            canvasState.execute(command);
            initialTransforms.clear();
        });

        return transformer;
    }
}

export default Transformer;