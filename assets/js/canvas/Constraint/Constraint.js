/**
 * Classe representing a constraint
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
     */
    constructor({ id, type, group, shapeIds, solvers, triggers, priority = 0, isVolatile = false }) {
        this.id = id;
        this.type = type;
        this.group = group;
        this.priority = priority;
        this.shapeIds = shapeIds;
        this.solvers = solvers; // r-methodes
        this.triggers = triggers // evenements déclencheurs
        this.isVolatile = isVolatile;

        this.currentInputs = []; // faciliter la détermination du graphe des r-méthodes
        this.currentOutputs = [];
    }

    /**
     * Chooses a solver function from available solvers
     * @returns {Solver}
     */
    chooseSolver() {
        const solver = this.solvers[0];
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