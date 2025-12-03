import SerializerInterface from "./SerializerInterface.js";

class JsonSerializer extends SerializerInterface {

    serialize(obj) {
        return JSON.stringify(obj);
    }
}

export default JsonSerializer