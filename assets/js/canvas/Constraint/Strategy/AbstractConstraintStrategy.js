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
     * Validation of params (if needed to check compatibility between sourceNode, targetNode and ConstraintType)
     * @param {Konva.Node} sourceNode
     * @param {Konva.Node} targetNode
     * @return {boolean}
     */
    validate(sourceNode, targetNode) {
        return true;
    }

    /**
     * @param {Konva.Node} sourceNode
     * @param {Konva.Node} targetNode
     * @return {Constraint}
     */
    create(sourceNode, targetNode) {
        throw new Error('Not implemented');
    }
}

export default AbstractConstraintStrategy;
