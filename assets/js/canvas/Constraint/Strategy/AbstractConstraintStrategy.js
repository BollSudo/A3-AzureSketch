/**
 * Abstract class for constraint validation and creation strategy
 */
class AbstractConstraintStrategy {
    constructor() {
        if(this.constructor === AbstractConstraintStrategy) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    /**
     * Validation of params (if needed to check compatibility between shapes and ConstraintType)
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     * @return {boolean}
     */
    validate(shapes) {
        return true;
    }

    /**
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     * @return {Constraint}
     */
    create(shapes) {
        throw new Error('Not implemented');
    }

    /**
     * Bind variables to Konva shape or group properties and add constraint and variabels to global registries
     * @param {Constraint} constraint
     * @param {Array<Konva.Shape | Konva.Group>} shapes
     * @return {void}
     */
    bind(constraint, shapes) {
        throw new Error('Not implemented');
    }
}

export default AbstractConstraintStrategy;
