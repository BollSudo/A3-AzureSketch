class AbstractShapeStrategy {
    constructor() {
        if(this.constructor === AbstractShapeStrategy) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    create(position, options = {}) {
        throw new Error("Not implemented");
    }

    update(shape, startPos, currentPos) {
        throw new Error("Not implemented");
    }
}

export default AbstractShapeStrategy;