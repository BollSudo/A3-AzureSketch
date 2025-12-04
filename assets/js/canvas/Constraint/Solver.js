import Variable from "./Variable";

export default class Solver {

    /**
     * @param {Variable[]} inputs
     * @param {Variable[]} outputs
     * @param {Function} solverFn
     */
    constructor(inputs, outputs, solverFn) {
        this.inputs = inputs;
        this.outputs = outputs;
        this.solver = solverFn;
    }

    solve() {
        this.solver();
    }
}