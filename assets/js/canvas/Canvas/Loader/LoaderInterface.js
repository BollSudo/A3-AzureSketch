class LoaderInterface {

    constructor() {
        if(this.constructor === LoaderInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    /** @returns {Stage} */
    load(canvasData, canvasContainerId) {
        throw new Error("Not implemented");
    }
}

export default LoaderInterface;