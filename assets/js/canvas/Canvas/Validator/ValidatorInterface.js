class ValidatorInterface {

    constructor() {
        if(this.constructor === ValidatorInterface) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    validate(canvasData) {
        throw new Error("Not implemented");
    }
}

export default ValidatorInterface