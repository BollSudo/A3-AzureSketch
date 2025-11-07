/**
 * Classe abstraite
 */
class AbstractConstraintStrategy {
    constructor() {
        if(this.constructor === AbstractConstraintStrategy) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    /**
     * Validation des paramètres (si besoin de vérifier la compatibilité entre type contrainte et type de source et target)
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
