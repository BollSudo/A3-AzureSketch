class AbstractComponent {
    constructor() {
        if(this.constructor === AbstractComponent) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }
}

export default AbstractComponent