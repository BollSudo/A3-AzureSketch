class SaverInterface {

    constructor() {
        if(this.constructor === SaverInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    async save(serializedData, canvasId) {
        throw new Error("Not implemented");
    }
}

export default SaverInterface