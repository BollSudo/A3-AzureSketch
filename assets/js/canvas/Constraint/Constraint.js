/**
 * Class representing a constraint
 */
class Constraint {

    /**
     * @param {string} id
     * @param {string} type from ConstraintType
     * @param {string} group from ConstraintGroup
     * @param {string[]} shapeIds shapes connected to the constraint
     * @param {Solver[]} solvers array of Solver (R-methods)
     * @param {string[]} triggers array of Konva trigger events name from TriggerType to listen to
     * @param {int} priority priority of the constraint
     * @param {boolean} isVolatile true if the constraint is volatile
     * @param {function} cleanerFn cleaner function to remove linked shapes from the canvas if needed (needs current stage as parameter)
     */
    constructor({ id, type, group, shapeIds, solvers, triggers, priority = 0, isVolatile = false, cleanerFn = null }) {
        this.id = id;
        this.type = type;
        this.group = group;
        this.priority = priority;
        this.shapeIds = shapeIds;
        this.solvers = solvers; // r-methodes
        this.triggers = triggers // evenements déclencheurs
        this.isVolatile = isVolatile;

        this.activeSolverIndex = 0;

        this.currentInputs = []; // faciliter la détermination du graphe des r-méthodes
        this.currentOutputs = [];
        this.cleanerFn = cleanerFn;
    }

    /**
     * Set the active solver by index
     * @param {number} index
     */
    setActiveSolver(index) {
        if (index >= 0 && index < this.solvers.length) {
            this.activeSolverIndex = index;
        }
    }

    /**
     * Chooses a solver function from available solvers
     * @returns {Solver}
     */
    chooseSolver() {
        const solver = this.solvers[this.activeSolverIndex];
        if (!solver) {
            console.error(`No solver found at index ${this.activeSolverIndex} for constraint ${this.id}`);
            return null;
        }
        this.currentOutputs = solver.outputs;
        this.currentInputs = solver.inputs;
        return solver;
    }

    toJSON() {
        return {
            type: this.type,
            shapeIds: this.shapeIds,
            _type: "ConstraintData"
        };
    }
}

export default Constraint;