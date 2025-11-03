import SerializerInterface from "./SerializerInterface.js";

class KonvaJsonSerializer extends SerializerInterface {
    // stage is a node from Konva
    serialize(stage) {
        return stage.toJSON();
    }
}

export default KonvaJsonSerializer