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
     * Validation of params (if needed to check compatibility between shapeOne, shapeTwo and ConstraintType)
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @return {boolean}
     */
    validate(shapeOne, shapeTwo) {
        return true;
    }

    /**
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @return {Constraint}
     */
    create(shapeOne, shapeTwo) {
        throw new Error('Not implemented');
    }

    /**
     * Bind variables to Konva shape or group properties and add constraint and variabels to global registries
     * @param {Constraint} constraint
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @return {void}
     */
    bind(constraint, shapeOne, shapeTwo) {
        throw new Error('Not implemented');
    }
}

export default AbstractConstraintStrategy;
