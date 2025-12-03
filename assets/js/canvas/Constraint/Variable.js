import constraintManager from "./ConstraintManager";

export default class Variable {

    /**
     * @param {string} id
     * @param value
     * @param {Konva.Group | Konva.Shape} shape
     */
    constructor(id, value, shape) {
        this.id = id;
        this.value = value;
        this.shape = shape;
        this.onChange = null;
    }

    setValue(value) {
        if (this.value === value) return;
        this.value = value;
        if (this.onChange) {
            this.onChange(value);
        }
        this.propagate();
    }

    propagate() {
        constraintManager.propagate([this]);
    }
}