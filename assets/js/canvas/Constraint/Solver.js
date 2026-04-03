import Variable from "./Variable";

export default class Solver {

    /**
     * @param {Variable[]} inputs
     * @param {Variable[]} outputs
     * @param {Function} solverFn
     * @param {string} name
     */
    constructor(name, inputs, outputs, solverFn) {
        this.inputs = inputs;
        this.outputs = outputs;
        this.solver = solverFn;
        this.name = name;
    }

    solve() {
        this.solver();
    }
}