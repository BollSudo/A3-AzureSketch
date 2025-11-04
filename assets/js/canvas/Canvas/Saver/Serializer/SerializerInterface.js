class SerializerInterface {

    constructor() {
        if(this.constructor === SerializerInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    /**
     * @param stage {Stage}
     */
    serialize(stage) {
        throw new Error("Not implemented");
    }
}

export default SerializerInterface;