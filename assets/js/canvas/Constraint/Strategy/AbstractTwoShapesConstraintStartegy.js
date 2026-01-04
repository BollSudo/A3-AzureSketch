import AbstractConstraintStrategy from "./AbstractConstraintStrategy";

export default class AbstractTwoShapesConstraintStartegy extends AbstractConstraintStrategy {
    constructor() {
        super();
        if(this.constructor === AbstractTwoShapesConstraintStartegy) {
            throw new TypeError("Abstract classes " + this.constructor.name + " can't be instantiated directly.");
        }
    }

    create(shapes) {
        const [shapeOne, shapeTwo] = shapes;
        return this._create(shapeOne, shapeTwo);
    }

    bind(constraint, shapes) {
        const [shapeOne, shapeTwo] = shapes;
        if (shapeOne === shapeTwo) {
            throw new Error("Cannot create constraint between the same shape");
        }
        this._bind(constraint, shapeOne, shapeTwo);
    }

    validate(shapes) {
        return shapes.length === 2;
    }

    /**
     * Internal method to create the constraint between two shapes.
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @returns {Constraint}
     */
    _create(shapeOne, shapeTwo) {
        throw new Error('Not implemented');
    }

    /**
     * Internal method to bind variables to Konva shape or group properties and add constraint and variabels to global registries
     * @param {Constraint} constraint
     * @param {Konva.Shape | Konva.Group} shapeOne
     * @param {Konva.Shape | Konva.Group} shapeTwo
     * @return {void}
     */
    _bind(constraint, shapeOne, shapeTwo) {
        throw new Error('Not implemented');
    }
}