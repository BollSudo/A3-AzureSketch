class SaverInterface {

    constructor() {
        if(this.constructor === SaverInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    save(serializedData) {
        throw new Error("Not implemented");
    }
}

export default SaverInterface