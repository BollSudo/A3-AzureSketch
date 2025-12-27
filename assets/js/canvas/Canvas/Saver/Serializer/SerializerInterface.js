class SerializerInterface {

    constructor() {
        if(this.constructor === SerializerInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    /**
     * @param obj {Object}
     * @return {string}
     */
    serialize(obj) {
        throw new Error("Not implemented");
    }
}

export default SerializerInterface;